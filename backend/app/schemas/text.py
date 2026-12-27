"""Text field types shared by the request schemas.

Text is cleaned before its length is checked, so blank text counts as empty.
"""

from typing import Annotated, Any

from pydantic import AfterValidator, BeforeValidator, Field

from ..services.japanese_text_service import Writing, check_writing, normalize_japanese_text

EMPTY = "This field cannot be empty."


def reject_null(value: Any) -> Any:
    """Refuse null for a field that may be left out but never emptied."""

    if value is None:
        raise ValueError(EMPTY)
    return value


def _clean_name(value: Any) -> Any:
    if not isinstance(value, str):
        return value
    return reject_null(" ".join(value.split()) or None)


def _clean_required(value: Any) -> Any:
    if not isinstance(value, str):
        return value
    return reject_null(normalize_japanese_text(value))


def _clean_optional(value: Any) -> Any:
    return normalize_japanese_text(value) if isinstance(value, str) else value


def _writing(writing: Writing) -> AfterValidator:
    def check(value: str | None) -> str | None:
        if value is not None:
            check_writing(value, writing)
        return value

    return AfterValidator(check)


Name = Annotated[str, Field(max_length=80), BeforeValidator(_clean_name)]
Meaning = Annotated[str, Field(max_length=300), BeforeValidator(_clean_required)]

_Writing = Annotated[str | None, Field(max_length=100), BeforeValidator(_clean_optional)]
Kanji = Annotated[_Writing, _writing("kanji")]
Hiragana = Annotated[_Writing, _writing("hiragana")]
Katakana = Annotated[_Writing, _writing("katakana")]
