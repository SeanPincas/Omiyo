"""Finished games and quiet practice. A game that was stopped halfway is not kept."""

from datetime import datetime
from uuid import UUID

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, Integer, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base


class PracticeGame(Base):
    __tablename__ = "practice_games"
    __table_args__ = (
        CheckConstraint("game IN ('karuta', 'shiritori', 'pairs', 'odd')", name="ck_practice_games_game"),
        CheckConstraint("form IN ('hiragana', 'katakana', 'kanji')", name="ck_practice_games_form"),
        CheckConstraint("rank IN ('S', 'A', 'B', 'C', 'D', 'E')", name="ck_practice_games_rank"),
        UniqueConstraint("user_id", "key", name="uq_practice_games_key"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    # Made by the website for each game, so a game that is sent twice is only saved once.
    key: Mapped[UUID] = mapped_column(nullable=False)
    game: Mapped[str] = mapped_column(String(20), nullable=False)
    form: Mapped[str] = mapped_column(String(20), nullable=False)
    rank: Mapped[str] = mapped_column(String(1), nullable=False)
    # How many turns the chosen intensity has. A lost game stops earlier.
    turns: Mapped[int] = mapped_column(Integer, nullable=False)
    right_turns: Mapped[int] = mapped_column(Integer, nullable=False)
    lives_lost: Mapped[int] = mapped_column(Integer, nullable=False)
    played_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    answers: Mapped[list["PracticeAnswer"]] = relationship(cascade="all, delete-orphan", passive_deletes=True)


class PracticeAnswer(Base):
    """One turn. It keeps the word as it was shown, so what was learned stays when the word is deleted."""

    __tablename__ = "practice_answers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    game_id: Mapped[int] = mapped_column(
        ForeignKey("practice_games.id", ondelete="CASCADE"), nullable=False, index=True
    )
    # Empty for a word that is not in the journal.
    entry_id: Mapped[int | None] = mapped_column(
        ForeignKey("entries.id", ondelete="SET NULL"), nullable=True, index=True
    )
    category_id: Mapped[int | None] = mapped_column(
        ForeignKey("categories.id", ondelete="SET NULL"), nullable=True, index=True
    )
    written: Mapped[str] = mapped_column(String(100), nullable=False)
    is_right: Mapped[bool] = mapped_column(nullable=False)


class QuietPractice(Base):
    """A kanji that was drawn, a word that was put in order, or an omikuji that was opened."""

    __tablename__ = "quiet_practices"
    __table_args__ = (
        CheckConstraint("kind IN ('drawing', 'scramble', 'omikuji')", name="ck_quiet_practices_kind"),
        Index("ix_quiet_practices_user_id_kind", "user_id", "kind"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    kind: Mapped[str] = mapped_column(String(20), nullable=False)
    # The fortune of an omikuji, such as 大吉.
    result: Mapped[str | None] = mapped_column(String(20), nullable=True)
    practiced_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
