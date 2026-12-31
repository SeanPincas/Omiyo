"""To learn list request and response schemas."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, model_validator

from .text import Hiragana, Kanji, Katakana, Meaning

MOST_AT_ONCE = 50


class ToLearnCreate(BaseModel):
    category_id: int | None = None
    kanji: Kanji = None
    hiragana: Hiragana = None
    katakana: Katakana = None
    meaning: Meaning

    @model_validator(mode="after")
    def require_kana(self) -> "ToLearnCreate":
        if not (self.hiragana or self.katakana):
            raise ValueError("A word needs its sound in hiragana or katakana.")
        return self


class ToLearnCreateMany(BaseModel):
    words: list[ToLearnCreate] = Field(min_length=1, max_length=MOST_AT_ONCE)


class ToLearnResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int | None
    kanji: str | None
    hiragana: str | None
    katakana: str | None
    meaning: str
    created_at: datetime


class ToLearnListResponse(BaseModel):
    items: list[ToLearnResponse]
    total: int
    page: int
    page_size: int
