"""Vocabulary entry request and response schemas."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from .text import Hiragana, Kanji, Katakana, Meaning, reject_null

EntryType = Literal["kanji", "hiragana", "katakana", "mixed"]


class EntryCreate(BaseModel):
    category_id: int
    kanji: Kanji = None
    hiragana: Hiragana = None
    katakana: Katakana = None
    romaji: str | None = Field(default=None, max_length=160)
    meaning: Meaning
    notes: str | None = None
    example_sentence: str | None = None
    example_meaning: str | None = None
    entry_type: EntryType | None = None

    @model_validator(mode="after")
    def require_japanese_text(self) -> "EntryCreate":
        if not any((self.kanji, self.hiragana, self.katakana)):
            raise ValueError("At least one of kanji, hiragana, or katakana is required.")
        return self


class EntryUpdate(BaseModel):
    category_id: int | None = None
    kanji: Kanji = None
    hiragana: Hiragana = None
    katakana: Katakana = None
    romaji: str | None = Field(default=None, max_length=160)
    meaning: Meaning | None = None
    notes: str | None = None
    example_sentence: str | None = None
    example_meaning: str | None = None
    entry_type: EntryType | None = None

    _reject_null = field_validator("category_id", "meaning", "entry_type", mode="before")(reject_null)


class EntryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    category_id: int
    kanji: str | None
    hiragana: str | None
    katakana: str | None
    romaji: str | None
    meaning: str
    notes: str | None
    example_sentence: str | None
    example_meaning: str | None
    entry_type: str
    created_at: datetime
    updated_at: datetime


class EntryListResponse(BaseModel):
    items: list[EntryResponse]
    total: int
    page: int
    page_size: int
