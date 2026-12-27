"""Decides whether a memory-game answer is correct."""

import re

from .japanese_text_service import normalize_japanese_text


def _clean(text: str) -> str:
    """Ignore capitals, extra spaces and full-width letters."""

    return (normalize_japanese_text(text) or "").casefold()


def _meanings(text: str) -> set[str]:
    """Split "a dog, hound" into {"dog", "hound"}."""

    parts = (part.strip() for part in re.split(r"[,;/]", _clean(text)))
    return {re.sub(r"^(a|an|the|to) (?=\S)", "", part) for part in parts if part}


def is_correct(answer: str, expected: str, answer_type: str) -> bool:
    """Accept any one listed meaning. Readings, romaji and categories must match exactly."""

    if answer_type == "meaning":
        given = _meanings(answer)
        return bool(given) and given <= _meanings(expected)
    return _clean(answer) == _clean(expected)
