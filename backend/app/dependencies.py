"""Shared FastAPI dependency exports."""

import logging

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from .clerk import ClerkUnavailableError, verify_token
from .config import Settings, get_settings
from .database import get_db
from .models.user import User
from .services.user_service import get_or_create_user

logger = logging.getLogger("omiyo.request")
bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Resolve the signed-in user from their Clerk token."""

    unauthorized = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Authentication is required.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise unauthorized
    try:
        clerk_id = verify_token(credentials.credentials)
    except jwt.InvalidTokenError:
        raise unauthorized from None
    except ClerkUnavailableError as exc:
        logger.error("Sign-in cannot be checked: %s", exc)
        raise HTTPException(status_code=503, detail="Sign-in is not available right now.") from None
    user = get_or_create_user(db, clerk_id)
    if not user.is_active:
        raise unauthorized
    return user


__all__ = ["Settings", "get_current_user", "get_db", "get_settings"]
