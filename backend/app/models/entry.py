"""Vocabulary entry database model."""

from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .base import TimestampMixin

if TYPE_CHECKING:
    from .category import Category
    from .user import User


class Entry(TimestampMixin, Base):
    """A user-owned Japanese vocabulary entry."""

    __tablename__ = "entries"
    __table_args__ = (
        CheckConstraint(
            "kanji IS NOT NULL OR hiragana IS NOT NULL OR katakana IS NOT NULL",
            name="ck_entries_has_japanese_text",
        ),
        CheckConstraint(
            "entry_type IN ('kanji', 'hiragana', 'katakana', 'mixed')",
            name="ck_entries_entry_type",
        ),
        Index("ix_entries_user_category", "user_id", "category_id"),
        Index("ix_entries_kanji_trgm", "kanji", postgresql_using="gin", postgresql_ops={"kanji": "gin_trgm_ops"}),
        Index(
            "ix_entries_hiragana_trgm",
            "hiragana",
            postgresql_using="gin",
            postgresql_ops={"hiragana": "gin_trgm_ops"},
        ),
        Index(
            "ix_entries_katakana_trgm",
            "katakana",
            postgresql_using="gin",
            postgresql_ops={"katakana": "gin_trgm_ops"},
        ),
        Index("ix_entries_romaji_trgm", "romaji", postgresql_using="gin", postgresql_ops={"romaji": "gin_trgm_ops"}),
        Index("ix_entries_meaning_trgm", "meaning", postgresql_using="gin", postgresql_ops={"meaning": "gin_trgm_ops"}),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    category_id: Mapped[int] = mapped_column(ForeignKey("categories.id", ondelete="RESTRICT"), nullable=False, index=True)
    kanji: Mapped[str | None] = mapped_column(String(100), nullable=True)
    hiragana: Mapped[str | None] = mapped_column(String(100), nullable=True)
    katakana: Mapped[str | None] = mapped_column(String(100), nullable=True)
    romaji: Mapped[str | None] = mapped_column(String(160), nullable=True)
    meaning: Mapped[str] = mapped_column(String(300), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    example_sentence: Mapped[str | None] = mapped_column(Text, nullable=True)
    # What the example says in English.
    example_meaning: Mapped[str | None] = mapped_column(Text, nullable=True)
    entry_type: Mapped[str] = mapped_column(String(20), nullable=False, default="mixed")

    user: Mapped["User"] = relationship(back_populates="entries")
    category: Mapped["Category"] = relationship(back_populates="entries")
