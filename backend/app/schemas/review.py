"""Review activity schemas."""

from datetime import datetime

from pydantic import BaseModel, Field


class ReviewEventCreate(BaseModel):
    entry_id: int = Field(gt=0)
    source: str = Field(default="manual", min_length=1, max_length=40)


class ReviewHistoryItem(BaseModel):
    entry_id: int
    category_id: int
    kanji: str | None
    hiragana: str | None
    katakana: str | None
    romaji: str | None
    meaning: str
    source: str
    reviewed_at: datetime


class ReviewHistoryResponse(BaseModel):
    items: list[ReviewHistoryItem]
    total: int
    page: int
    page_size: int


class CategoryReviewStat(BaseModel):
    category_id: int
    category_name: str
    event_count: int


class ReviewStatsResponse(BaseModel):
    total_events: int
    unique_entries: int
    categories: list[CategoryReviewStat]
