"""Application configuration loaded from environment variables."""

from functools import lru_cache

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime settings shared by the FastAPI application."""

    app_env: str = "development"
    app_debug: bool = True
    api_prefix: str = "/api/v1"
    database_url: str = "postgresql+psycopg://omiyo:omiyo@localhost:5432/omiyo"
    secret_key: str = "omiyo-development-secret-change-me"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    db_pool_size: int = 5
    db_max_overflow: int = 10
    db_pool_timeout: int = 30
    rate_limit_requests: int = 120
    rate_limit_window_seconds: int = 60
    max_request_body_bytes: int = 1_000_000
    security_headers_enabled: bool = True
    redis_url: str | None = None
    auth_rate_limit_requests: int = 10
    auth_rate_limit_window_seconds: int = 60

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        """Return configured CORS origins as a clean list."""

        # Keep environment configuration ergonomic while passing clean values to CORS.
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @model_validator(mode="after")
    def validate_runtime_safety(self) -> "Settings":
        # Production must fail fast rather than boot with development secrets or debug mode.
        if self.app_env.lower() in {"production", "prod"}:
            if self.secret_key == "omiyo-development-secret-change-me" or len(self.secret_key) < 32:
                raise ValueError("SECRET_KEY must be a unique value of at least 32 characters in production.")
            if "*" in self.cors_origin_list:
                raise ValueError("Wildcard CORS origins are not allowed in production.")
            if self.app_debug:
                raise ValueError("APP_DEBUG must be false in production.")
        return self


@lru_cache
def get_settings() -> Settings:
    """Return one cached settings instance for the application process."""

    return Settings()
