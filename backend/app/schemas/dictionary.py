"""Dictionary response schemas."""

from pydantic import BaseModel, ConfigDict


class DictionaryWordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    written: str
    kana: str
    meaning: str
