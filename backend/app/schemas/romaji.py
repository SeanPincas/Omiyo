"""Romaji conversion schemas."""

from pydantic import BaseModel, Field


class RomajiRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500)


class RomajiResponse(BaseModel):
    original: str
    normalized: str
    romaji: str
    system: str = "modified-hepburn"
