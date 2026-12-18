"""Japanese text analysis schemas."""

from pydantic import BaseModel, Field


class JapaneseTextAnalysisRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500)


class JapaneseTextAnalysisResponse(BaseModel):
    original: str
    normalized: str
    script: str
    scripts: list[str]
