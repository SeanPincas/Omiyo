"""Small, dependency-free production hardening middleware."""

from uuid import uuid4
import logging

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware, RequestResponseEndpoint
from starlette.responses import Response

from .errors import error_response
from .visitor import visitor_key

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
                return error_response(413, "Request body is too large.")
        return await call_next(request)


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Applies the general request limit, counted per person and page."""

    def __init__(self, app, requests: int, window_seconds: int) -> None:
        super().__init__(app)
        self.requests = requests
        self.window_seconds = window_seconds

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        key = f"{await visitor_key(request)}:{request.url.path}"
        if not await request.app.state.limiter.allows(key, self.requests, self.window_seconds):
            return error_response(
                429, "Too many requests. Try again later.", headers={"Retry-After": str(self.window_seconds)}
            )
        return await call_next(request)


class UnhandledErrorMiddleware(BaseHTTPMiddleware):
    """Turns unexpected errors into a response that the other layers can still complete."""

    async def dispatch(self, request: Request, call_next: RequestResponseEndpoint) -> Response:
        try:
            return await call_next(request)
        except Exception:
            logger.exception("Unhandled error while processing %s", request.url.path)
            return error_response(500, "An unexpected error occurred.")
