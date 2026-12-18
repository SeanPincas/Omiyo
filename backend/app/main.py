"""FastAPI application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.v1.router import router as api_router
from .config import get_settings
from .errors import register_error_handlers
from .logging_config import configure_logging
from .middleware import RequestContextMiddleware, RequestSizeLimitMiddleware, SecurityHeadersMiddleware, SharedRateLimitMiddleware

settings = get_settings()
configure_logging(settings.app_debug)

app = FastAPI(
    title="Omiyo API",
    version="0.1.0",
    description="API for Japanese vocabulary journaling and review.",
)

# Browser access is limited to explicitly configured SvelteKit origins.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# These middleware layers add observability and basic HTTP abuse protection.
app.add_middleware(RequestContextMiddleware)
if settings.security_headers_enabled:
    app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RequestSizeLimitMiddleware, max_bytes=settings.max_request_body_bytes)
app.add_middleware(
    SharedRateLimitMiddleware,
    redis_url=settings.redis_url,
    requests=settings.rate_limit_requests,
    window_seconds=settings.rate_limit_window_seconds,
    auth_requests=settings.auth_rate_limit_requests,
    auth_window_seconds=settings.auth_rate_limit_window_seconds,
)

app.include_router(api_router, prefix=settings.api_prefix)
register_error_handlers(app)
