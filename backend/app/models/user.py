"""User database model."""

from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .base import TimestampMixin


class User(TimestampMixin, Base):
    """Application user and owner of user-specific resources."""

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    # Clerk keeps the email, name and password. We only keep its ID for the person.
    clerk_id: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    categories: Mapped[list["Category"]] = relationship(back_populates="user")
    entries: Mapped[list["Entry"]] = relationship(back_populates="user")
