"""FastAPI application entry point."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.v1.router import router as api_router
from .config import get_settings
from .database import engine
from .database_updates import update_tables
from .dictionary_startup import fill_in_background
from .errors import register_error_handlers
from .logging_config import configure_logging
from .middleware import (
    RateLimitMiddleware,
    RequestContextMiddleware,
    RequestSizeLimitMiddleware,
    SecurityHeadersMiddleware,
    UnhandledErrorMiddleware,
)
from .rate_limit import RateLimiter
from .startup import log_startup

settings = get_settings()
configure_logging(settings.app_debug)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncGenerator[None, None]:
    log_startup(engine, settings.app_url, settings.clerk_publishable_key)
    update_tables(engine, settings)
    if settings.fill_empty_dictionary:
        fill_in_background()
    yield


app = FastAPI(
    title="Omiyo API",
    version="0.1.0",
    description="API for Japanese vocabulary journaling and review.",
    lifespan=lifespan,
)

app.state.limiter = RateLimiter(settings.redis_url)

# The last layer added is the first to see a request and the last to see a response.
app.add_middleware(UnhandledErrorMiddleware)
app.add_middleware(
    RateLimitMiddleware,
    requests=settings.rate_limit_requests,
    window_seconds=settings.rate_limit_window_seconds,
)
app.add_middleware(RequestSizeLimitMiddleware, max_bytes=settings.max_request_body_bytes)
if settings.security_headers_enabled:
    app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RequestContextMiddleware)
# CORS stays outermost: every response gets its headers, errors included, and
# preflight requests are answered before they reach the request limit.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix=settings.api_prefix)
register_error_handlers(app)
