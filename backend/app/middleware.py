"""Small, dependency-free production hardening middleware."""

from collections import defaultdict, deque
from time import monotonic
from uuid import uuid4
import logging

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response
from redis.asyncio import Redis

from .config import Settings

logger = logging.getLogger("omiyo.request")


class RequestContextMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        request_id = request.headers.get("X-Request-ID", str(uuid4()))
        request.state.request_id = request_id
        response = await call_next(request)
        response.headers["X-Request-ID"] = request_id
        logger.info("request_completed", extra={"request_id": request_id, "method": request.method, "path": request.url.path, "status_code": response.status_code})
        return response


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        return response


class RequestSizeLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app, max_bytes: int) -> None:
        super().__init__(app)
        self.max_bytes = max_bytes

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        length = request.headers.get("content-length")
        if length:
            try:
                exceeds_limit = int(length) > self.max_bytes
            except ValueError:
                exceeds_limit = True
            if exceeds_limit:
                return JSONResponse(status_code=413, content={"detail": "Request body is too large."})
        return await call_next(request)


class InMemoryRateLimitMiddleware(BaseHTTPMiddleware):
    """Development-safe limiter; use a shared Redis limiter for multiple replicas."""

    def __init__(self, app, requests: int, window_seconds: int) -> None:
        super().__init__(app)
        self.requests = requests
        self.window_seconds = window_seconds
        self.hits: dict[str, deque[float]] = defaultdict(deque)

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        now = monotonic()
        key = f"{request.client.host if request.client else 'unknown'}:{request.url.path}"
        bucket = self.hits[key]
        while bucket and now - bucket[0] >= self.window_seconds:
            bucket.popleft()
        if len(bucket) >= self.requests:
            return JSONResponse(status_code=429, content={"detail": "Too many requests. Try again later."}, headers={"Retry-After": str(self.window_seconds)})
        bucket.append(now)
        return await call_next(request)


class SharedRateLimitMiddleware(BaseHTTPMiddleware):
    """Redis-backed limiter for multiple API processes, with local fallback."""

    def __init__(
        self,
        app,
        redis_url: str | None,
        requests: int,
        window_seconds: int,
        auth_requests: int,
        auth_window_seconds: int,
    ) -> None:
        super().__init__(app)
        self.redis = Redis.from_url(redis_url, decode_responses=True) if redis_url else None
        self.local = InMemoryRateLimitMiddleware(app, requests, window_seconds)
        self.requests = requests
        self.window_seconds = window_seconds
        self.auth_requests = auth_requests
        self.auth_window_seconds = auth_window_seconds

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        is_auth_attempt = request.url.path.endswith("/auth/login") or request.url.path.endswith("/auth/register")
        limit = self.auth_requests if is_auth_attempt else self.requests
        window = self.auth_window_seconds if is_auth_attempt else self.window_seconds
        client_ip = request.client.host if request.client else "unknown"
        key = f"omiyo:ratelimit:{client_ip}:{request.url.path}"

        if self.redis is None:
            return await self.local.dispatch(request, call_next)
        try:
            count = await self.redis.incr(key)
            if count == 1:
                await self.redis.expire(key, window)
            if count > limit:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many requests. Try again later."},
                    headers={"Retry-After": str(window)},
                )
        except Exception:
            # Redis failure must not take the API offline; local limiting remains active.
            logger.warning("shared_rate_limiter_unavailable", exc_info=True)
            return await self.local.dispatch(request, call_next)
        return await call_next(request)
