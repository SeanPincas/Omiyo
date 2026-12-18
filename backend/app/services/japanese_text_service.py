"""Deterministic Japanese text detection and normalization utilities."""

import re
import unicodedata
from typing import Literal

ScriptType = Literal["kanji", "hiragana", "katakana", "latin", "number", "punctuation", "mixed", "other"]
EntryType = Literal["kanji", "hiragana", "katakana", "mixed"]

KANJI_PATTERN = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]")
HIRAGANA_PATTERN = re.compile(r"[\u3040-\u309f]")
KATAKANA_PATTERN = re.compile(r"[\u30a0-\u30fa\u30fc-\u30ff\u31f0-\u31ff]")
LATIN_PATTERN = re.compile(r"[A-Za-z]")
NUMBER_PATTERN = re.compile(r"[0-9０-９]")


def normalize_japanese_text(value: str | None) -> str | None:
    """Normalize Unicode width and surrounding/internal whitespace."""

    if value is None:
        return None
    normalized = unicodedata.normalize("NFKC", value)
    normalized = " ".join(normalized.strip().split())
    return normalized or None


def detect_scripts(value: str | None) -> set[str]:
    """Return the writing systems found in a string."""

    text = normalize_japanese_text(value) or ""
    scripts: set[str] = set()
    if KANJI_PATTERN.search(text):
        scripts.add("kanji")
    if HIRAGANA_PATTERN.search(text):
        scripts.add("hiragana")
    if KATAKANA_PATTERN.search(text):
        scripts.add("katakana")
    if LATIN_PATTERN.search(text):
        scripts.add("latin")
    if NUMBER_PATTERN.search(text):
        scripts.add("number")
    if any(unicodedata.category(char).startswith("P") for char in text):
        scripts.add("punctuation")
    if not scripts and text:
        scripts.add("other")
    return scripts


def detect_script(value: str | None) -> ScriptType:
    """Classify a string by its dominant writing system."""

    scripts = detect_scripts(value)
    japanese = scripts.intersection({"kanji", "hiragana", "katakana"})
    if len(japanese) == 1:
        return next(iter(japanese))  # type: ignore[return-value]
    if len(japanese) > 1:
        return "mixed"
    if "latin" in scripts:
        return "latin"
    if "number" in scripts:
        return "number"
    if "punctuation" in scripts:
        return "punctuation"
    return "other"


def suggest_entry_type(kanji: str | None, hiragana: str | None, katakana: str | None) -> EntryType:
    """Suggest the vocabulary entry type from populated writing fields."""

    populated = [bool(normalize_japanese_text(value)) for value in (kanji, hiragana, katakana)]
    if sum(populated) > 1:
        return "mixed"
    if populated[0]:
        return "kanji"
    if populated[1]:
        return "hiragana"
    if populated[2]:
        return "katakana"
    return "mixed"


def has_japanese_text(*values: str | None) -> bool:
    """Return whether any supplied value contains Japanese writing."""

    return any(detect_script(value) in {"kanji", "hiragana", "katakana", "mixed"} for value in values)
