"""User preference request and response schemas."""

from typing import Annotated, Literal
from zoneinfo import available_timezones

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator

from ..models.user_preferences import (
    DEFAULT_AMOUNT,
    DEFAULT_FORM,
    DEFAULT_WEEKLY_GOAL,
    DEFAULT_WORDS_PER_PAGE,
    DEFAULT_WORDS_VIEW,
    LARGEST_WEEKLY_GOAL,
)
from .practice import Form
from .text import reject_null

# The website decides how many words each amount shows.
Amount = Literal["calm", "steady", "intense"]
WordsView = Literal["list", "grid"]
WordsPerPage = Literal[10, 25, 30, 50]


def _known_time_zone(value: str) -> str:
    if value not in available_timezones():
        raise ValueError("This time zone is not known.")
    return value


TimeZone = Annotated[str, AfterValidator(_known_time_zone)]
WeeklyGoal = Annotated[int, Field(ge=1, le=LARGEST_WEEKLY_GOAL)]


class PreferencesUpdate(BaseModel):
    """Only the fields that are sent are changed."""

    words_on_home: Amount | None = None
    words_of_the_day: Amount | None = None
    words_per_practice: Amount | None = None
    practice_form: Form | None = None
    questions_on_home: Amount | None = None
    words_view: WordsView | None = None
    words_per_page: WordsPerPage | None = None
    weekly_goal: WeeklyGoal | None = None
    tutorial_done: bool | None = None
    time_zone: TimeZone | None = None

    _reject_null = field_validator("*", mode="before")(reject_null)


class PreferencesResponse(BaseModel):
    """The defaults here are what a user has before changing anything."""

    model_config = ConfigDict(from_attributes=True)

    words_on_home: Amount = DEFAULT_AMOUNT
    words_of_the_day: Amount = DEFAULT_AMOUNT
    words_per_practice: Amount = DEFAULT_AMOUNT
    practice_form: Form = DEFAULT_FORM
    questions_on_home: Amount = DEFAULT_AMOUNT
    words_view: WordsView = DEFAULT_WORDS_VIEW
    words_per_page: WordsPerPage = DEFAULT_WORDS_PER_PAGE
    weekly_goal: int = DEFAULT_WEEKLY_GOAL
    tutorial_done: bool = False
    time_zone: str | None = None
