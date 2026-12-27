"""Progress shown on the Home page and in its stats card."""

from datetime import date

from pydantic import BaseModel


class DayCount(BaseModel):
    day: date
    count: int


class CollectedKanji(BaseModel):
    character: str
    # How it sounds in its word. Empty when the word has other kanji too, because then
    # nobody can tell which part of the sound belongs to which kanji.
    reading: str | None
    word: str
    word_reading: str | None


class ProgressResponse(BaseModel):
    today: date
    total_words: int
    words_this_week: int
    weekly_goal: int
    practiced_words: int
    current_streak: int
    longest_streak: int
    # Words added and words practiced, together. Days with nothing are left out.
    activity: list[DayCount]
    # Different words practiced per day, newest first.
    practice_days: list[DayCount]
    # All words at the end of each month, oldest first.
    words_by_month: list[DayCount]
    hiragana: list[str]
    katakana: list[str]
    # Newest first.
    kanji: list[CollectedKanji]
