"""What a user has chosen, on the Settings page or while using Omiyo."""

from sqlalchemy import Boolean, CheckConstraint, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from ..database import Base
from .base import TimestampMixin

DEFAULT_AMOUNT = "steady"
DEFAULT_FORM = "hiragana"
DEFAULT_WORDS_VIEW = "list"
DEFAULT_WORDS_PER_PAGE = 10
DEFAULT_WEEKLY_GOAL = 10
LARGEST_WEEKLY_GOAL = 100


class UserPreferences(TimestampMixin, Base):
    """One row per user. No row means the user has not changed anything yet."""

    __tablename__ = "user_preferences"
    __table_args__ = (
        CheckConstraint("words_on_home IN ('calm', 'steady', 'intense')", name="ck_words_on_home"),
        CheckConstraint("words_of_the_day IN ('calm', 'steady', 'intense')", name="ck_words_of_the_day"),
        CheckConstraint("words_per_practice IN ('calm', 'steady', 'intense')", name="ck_words_per_practice"),
        CheckConstraint("practice_form IN ('hiragana', 'katakana', 'kanji')", name="ck_practice_form"),
        CheckConstraint("questions_on_home IN ('calm', 'steady', 'intense')", name="ck_questions_on_home"),
        CheckConstraint("words_view IN ('list', 'grid')", name="ck_words_view"),
        CheckConstraint("words_per_page IN (10, 25, 30, 50)", name="ck_words_per_page"),
        CheckConstraint(f"weekly_goal BETWEEN 1 AND {LARGEST_WEEKLY_GOAL}", name="ck_weekly_goal"),
    )

    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    # Each feature has its own amount, so one can be calm while another is intense.
    words_on_home: Mapped[str] = mapped_column(String(20), default=DEFAULT_AMOUNT, nullable=False)
    words_of_the_day: Mapped[str] = mapped_column(String(20), default=DEFAULT_AMOUNT, nullable=False)
    words_per_practice: Mapped[str] = mapped_column(String(20), default=DEFAULT_AMOUNT, nullable=False)
    # The form that was chosen last on the Practice page, for every game.
    practice_form: Mapped[str] = mapped_column(String(20), default=DEFAULT_FORM, nullable=False)
    # How often the small practice on Home brings a new question.
    questions_on_home: Mapped[str] = mapped_column(String(20), default=DEFAULT_AMOUNT, nullable=False)
    # How the Words page was last left. These two are not on the Settings page.
    words_view: Mapped[str] = mapped_column(String(20), default=DEFAULT_WORDS_VIEW, nullable=False)
    words_per_page: Mapped[int] = mapped_column(Integer, default=DEFAULT_WORDS_PER_PAGE, nullable=False)
    # New words per week.
    weekly_goal: Mapped[int] = mapped_column(Integer, default=DEFAULT_WEEKLY_GOAL, nullable=False)
    # Finished or skipped, so it does not start by itself again.
    tutorial_done: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    # Such as "Asia/Manila". Empty until the website has told us where the user is.
    time_zone: Mapped[str | None] = mapped_column(String(64), nullable=True)
