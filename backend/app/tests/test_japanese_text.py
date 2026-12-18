"""Tests for Japanese text normalization and script analysis."""

from fastapi.testclient import TestClient

from app.main import app
from app.services.japanese_text_service import (
    detect_script,
    detect_scripts,
    normalize_japanese_text,
    suggest_entry_type,
)


client = TestClient(app)


def test_detects_japanese_scripts() -> None:
    # Mixed text should report meaningful scripts without misclassifying punctuation.
    assert detect_script("犬") == "kanji"
    assert detect_script("いぬ") == "hiragana"
    assert detect_script("イヌ") == "katakana"
    assert detect_script("犬・いぬ") == "mixed"
    assert "punctuation" in detect_scripts("犬・いぬ")
    assert "katakana" not in detect_scripts("犬・いぬ")


def test_normalizes_unicode_width_and_whitespace() -> None:
    # User-entered text is normalized before classification or persistence.
    assert normalize_japanese_text("  ＡＢＣ　犬  ") == "ABC 犬"


def test_suggests_entry_type_from_fields() -> None:
    # Entry type can be inferred from the writing fields supplied by the user.
    assert suggest_entry_type("犬", None, None) == "kanji"
    assert suggest_entry_type(None, "いぬ", None) == "hiragana"
    assert suggest_entry_type(None, None, "イヌ") == "katakana"
    assert suggest_entry_type("犬", "いぬ", "イヌ") == "mixed"


def test_japanese_analysis_endpoint() -> None:
    response = client.post("/api/v1/japanese/analyze", json={"text": "  犬・いぬ  "})

    assert response.status_code == 200
    assert response.json()["normalized"] == "犬・いぬ"
    assert response.json()["script"] == "mixed"


def test_character_metadata_is_explicitly_not_found_until_imported() -> None:
    response = client.get("/api/v1/japanese/characters/犬")

    assert response.status_code == 404

