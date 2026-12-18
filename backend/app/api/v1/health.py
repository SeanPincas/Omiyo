"""Health-check endpoint."""

from fastapi import APIRouter

from ...config import get_settings

router = APIRouter()


@router.get("/health")
def health_check() -> dict[str, str]:
    """Return a minimal API health response."""

    settings = get_settings()
    return {"status": "ok", "service": "omiyo-api", "environment": settings.app_env}
