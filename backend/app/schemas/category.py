"""Category request and response schemas."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from .text import Name, reject_null


class CategoryCreate(BaseModel):
    name: Name
    description: str | None = Field(default=None, max_length=500)
    color: str | None = Field(default=None, max_length=32)
    icon: str | None = Field(default=None, max_length=50)


class CategoryUpdate(BaseModel):
    name: Name | None = None
    description: str | None = Field(default=None, max_length=500)
    color: str | None = Field(default=None, max_length=32)
    icon: str | None = Field(default=None, max_length=50)

    _reject_null = field_validator("name", mode="before")(reject_null)


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    name: str
    slug: str
    description: str | None
    color: str | None
    icon: str | None
    created_at: datetime
    updated_at: datetime
