"""Tests for kana-to-romaji conversion."""

import json
from pathlib import Path

import pytest

from app.services.romaji_service import kana_to_romaji


# The landing page word box converts kana in the browser. Its tests read this same
# list, so both sides always agree.
WORDS = json.loads((Path(__file__).parent / "data" / "romaji_words.json").read_text(encoding="utf-8"))


@pytest.mark.parametrize(("kana", "romaji"), WORDS.items())
def test_shared_word_list(kana, romaji) -> None:
    assert kana_to_romaji(kana) == romaji


def test_kanji_and_punctuation_are_preserved() -> None:
    assert kana_to_romaji("犬・いぬ") == "犬・inu"


def test_romaji_endpoint(client) -> None:
    response = client.post("/api/v1/japanese/romanize", json={"text": "  ありがとう  "})

    assert response.status_code == 200
    assert response.json()["romaji"] == "arigatou"
    assert response.json()["system"] == "modified-hepburn"
