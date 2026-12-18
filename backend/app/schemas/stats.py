"""Vocabulary statistics schemas."""

from pydantic import BaseModel


class CategoryCount(BaseModel):
    category_id: int
    category_name: str
    count: int


class EntryStatsResponse(BaseModel):
    total: int
    by_entry_type: dict[str, int]
    by_category: list[CategoryCount]
