"""Ephemeral memory-game schemas."""

from typing import Literal

from pydantic import BaseModel, Field

GameMode = Literal["meaning", "reading", "romaji", "category"]
Rating = Literal["E", "D", "C", "B", "A", "S"]


class GameSessionCreate(BaseModel):
    category_id: int | None = None
    game_mode: GameMode = "meaning"
    question_count: int = Field(default=5, ge=1, le=20)


class GameCard(BaseModel):
    position: int
    entry_id: int
    prompt: str
    answer_type: str


class GameSessionResponse(BaseModel):
    session_id: str
    game_mode: GameMode
    cards: list[GameCard]
    expires_in_seconds: int


class GameAnswerRequest(BaseModel):
    position: int = Field(ge=0)
    answer: str = Field(min_length=1, max_length=300)


class GameAnswerResponse(BaseModel):
    position: int
    answered_count: int
    remaining_count: int


class GameReviewItem(BaseModel):
    entry_id: int
    prompt: str
    answer: str


class GameCompletionResponse(BaseModel):
    rating: Rating
    review_items: list[GameReviewItem]
    message: str
