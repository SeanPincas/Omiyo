"""Schemas for finished games, quiet practice and the numbers on the Practice page."""

from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, model_validator

from ..services.practice_rules import TURNS, is_finished

Game = Literal["karuta", "shiritori", "pairs", "odd"]
Form = Literal["hiragana", "katakana", "kanji"]
Rank = Literal["S", "A", "B", "C", "D", "E"]
Written = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]


class AnswerCreate(BaseModel):
    """One turn. `written` is the word as the card showed it."""

    entry_id: int | None = None
    written: Written
    is_right: bool


class GameCreate(BaseModel):
    """A finished game, with its turns in the order they were played."""

    key: UUID
    game: Game
    form: Form
    intensity: Literal["calm", "steady", "intense"]
    # The category that was played, if it was not all of them.
    category_id: int | None = None
    answers: list[AnswerCreate] = Field(min_length=1, max_length=max(TURNS.values()))

    @model_validator(mode="after")
    def require_the_end(self) -> "GameCreate":
        if not is_finished([answer.is_right for answer in self.answers], TURNS[self.intensity]):
            raise ValueError("This game is not finished.")
        return self


class GameSaved(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    rank: Rank
    turns: int
    right_turns: int
    lives_lost: int


class QuietCreate(BaseModel):
    kind: Literal["drawing", "scramble", "omikuji"]
    result: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=20)] | None = None


class LastGame(BaseModel):
    game: Game
    rank: Rank


class BestOfGame(BaseModel):
    """Both are empty until there is something to show."""

    game: Game
    rank: Rank | None
    category: str | None
    category_icon: str | None


class PracticeWord(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    kanji: str | None
    hiragana: str | None
    katakana: str | None
    romaji: str | None
    meaning: str


class PracticeStats(BaseModel):
    # Oldest first.
    last_games: list[LastGame]
    best: list[BestOfGame]
    see_again: list[PracticeWord]
    know_well: list[PracticeWord]
    hiragana_percent: int
    katakana_percent: int
    # Hiragana and katakana. Started: right at least once, but not often enough yet.
    letters_mastered: list[str]
    letters_started: list[str]
    kanji: int
    perfect_wins: int
    games_played: int
    wins_in_a_row: int
    # Of all answers. Empty before the first game.
    right_percent: int | None
    # Words in the journal that were in no game yet.
    not_practiced: int
    kanji_drawn: int
    words_in_order: int
    last_omikuji: str | None
