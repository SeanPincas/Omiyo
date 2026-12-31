"""A word the user wants to add to the journal later."""

from sqlalchemy import CheckConstraint, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from ..database import Base
from .base import TimestampMixin


class ToLearnWord(TimestampMixin, Base):
    """Not an entry yet, so it is in no practice and counts in no stats. It leaves this list as soon as
    the same word is saved in the journal."""

    __tablename__ = "to_learn_words"
    __table_args__ = (
        CheckConstraint("hiragana IS NOT NULL OR katakana IS NOT NULL", name="ck_to_learn_words_has_kana"),
        UniqueConstraint(
            "user_id",
            "kanji",
            "hiragana",
            "katakana",
            name="uq_to_learn_words_word",
            postgresql_nulls_not_distinct=True,
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    # Only a suggestion for the form. The user can choose another one.
    category_id: Mapped[int | None] = mapped_column(
        ForeignKey("categories.id", ondelete="SET NULL"), nullable=True, index=True
    )
    kanji: Mapped[str | None] = mapped_column(String(100), nullable=True)
    hiragana: Mapped[str | None] = mapped_column(String(100), nullable=True)
    katakana: Mapped[str | None] = mapped_column(String(100), nullable=True)
    meaning: Mapped[str] = mapped_column(String(300), nullable=False)
