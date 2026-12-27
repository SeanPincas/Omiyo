"""Finds the Omiyo user behind a Clerk sign-in."""

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..models.user import User
from .category_service import create_default_categories


def get_or_create_user(db: Session, clerk_id: str) -> User:
    """Return the user, creating them with the starting categories on their first visit."""

    find = select(User).where(User.clerk_id == clerk_id)
    user = db.scalar(find)
    if user is not None:
        return user

    user = User(clerk_id=clerk_id)
    db.add(user)
    try:
        db.flush()
    except IntegrityError:
        # Another request for the same new person was a moment faster.
        db.rollback()
        return db.scalars(find).one()
    # This also commits, so a user never exists without their categories.
    create_default_categories(db, user.id)
    return user
