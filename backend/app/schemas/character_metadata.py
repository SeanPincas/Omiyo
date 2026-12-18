"""Character metadata schemas."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class CharacterMetadataResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    character: str
    script_type: Literal["kanji", "hiragana", "katakana"]
    meanings: list[str]
    readings: list[str]
    radical: str | None
    stroke_count: int | None
    jlpt_level: int | None
    stroke_data: dict | None
    source: str
    source_url: str | None
    fetched_at: datetime | None


class CharacterMetadataCreate(BaseModel):
    character: str = Field(min_length=1, max_length=8)
    script_type: Literal["kanji", "hiragana", "katakana"]
    meanings: list[str] = Field(default_factory=list)
    readings: list[str] = Field(default_factory=list)
    radical: str | None = None
    stroke_count: int | None = Field(default=None, ge=1)
    jlpt_level: int | None = Field(default=None, ge=1, le=5)
    stroke_data: dict | None = None
    source: str = Field(min_length=1, max_length=100)
    source_url: str | None = None
