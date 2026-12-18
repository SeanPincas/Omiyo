"""Vocabulary entry request and response schemas."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

EntryType = Literal["kanji", "hiragana", "katakana", "mixed"]


class EntryCreate(BaseModel):
    category_id: int
    kanji: str | None = Field(default=None, max_length=100)
    hiragana: str | None = Field(default=None, max_length=100)
    katakana: str | None = Field(default=None, max_length=100)
    romaji: str | None = Field(default=None, max_length=160)
    meaning: str = Field(min_length=1, max_length=300)
    notes: str | None = None
    example_sentence: str | None = None
    entry_type: EntryType | None = None

    @model_validator(mode="after")
    def require_japanese_text(self) -> "EntryCreate":
        if not any((self.kanji, self.hiragana, self.katakana)):
            raise ValueError("At least one of kanji, hiragana, or katakana is required.")
        self.meaning = self.meaning.strip()
        return self


class EntryUpdate(BaseModel):
    category_id: int | None = None
    kanji: str | None = Field(default=None, max_length=100)
    hiragana: str | None = Field(default=None, max_length=100)
    katakana: str | None = Field(default=None, max_length=100)
    romaji: str | None = Field(default=None, max_length=160)
    meaning: str | None = Field(default=None, min_length=1, max_length=300)
    notes: str | None = None
    example_sentence: str | None = None
    entry_type: EntryType | None = None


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
    entry_type: str
    created_at: datetime
    updated_at: datetime


class EntryListResponse(BaseModel):
    items: list[EntryResponse]
    total: int
    page: int
    page_size: int
