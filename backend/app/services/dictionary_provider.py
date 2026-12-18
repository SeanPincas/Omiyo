"""Provider boundary for future dictionary and stroke-data integrations."""

from dataclasses import dataclass
from typing import Protocol


@dataclass
class CharacterLookup:
    """Provider-neutral metadata result."""

    character: str
    script_type: str
    meanings: list[str]
    readings: list[str]
    radical: str | None = None
    stroke_count: int | None = None
    jlpt_level: int | None = None
    stroke_data: dict | None = None
    source: str = "unknown"
    source_url: str | None = None


class DictionaryProvider(Protocol):
    """Interface implemented by dictionary or stroke-data providers."""

    def lookup(self, character: str) -> CharacterLookup | None:
        """Return metadata for a character when the provider has it."""


class UnconfiguredDictionaryProvider:
    """Safe placeholder until an approved provider is selected."""

    def lookup(self, character: str) -> CharacterLookup | None:
        del character
        return None
