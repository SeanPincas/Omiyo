"""Authentication business logic."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models.user import User
from ..schemas.auth import UserCreate
from ..security import hash_password, verify_password


def get_user_by_email(db: Session, email: str) -> User | None:
    """Find a user by normalized email."""

    return db.scalar(select(User).where(User.email == email.lower()))


def create_user(db: Session, payload: UserCreate) -> User:
    """Create and persist a user with a hashed password."""

    user = User(
        email=payload.email,
        display_name=payload.display_name,
        password_hash=hash_password(payload.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


def authenticate_user(db: Session, email: str, password: str) -> User | None:
    """Return a valid active user or None."""

    user = get_user_by_email(db, email)
    if user is None or not user.is_active or not verify_password(password, user.password_hash):
        return None
    return user
