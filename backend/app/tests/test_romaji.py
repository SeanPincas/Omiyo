from fastapi.testclient import TestClient

from app.main import app
from app.services.romaji_service import kana_to_romaji


client = TestClient(app)


def test_basic_hiragana_and_katakana() -> None:
    assert kana_to_romaji("いぬ") == "inu"
    assert kana_to_romaji("イヌ") == "inu"


def test_combination_sounds_and_dakuten() -> None:
    assert kana_to_romaji("きょう") == "kyou"
    assert kana_to_romaji("がっこう") == "gakkou"
    assert kana_to_romaji("しゅくだい") == "shukudai"


def test_long_vowels_and_loanwords() -> None:
    assert kana_to_romaji("コーヒー") == "koohii"


def test_kanji_and_punctuation_are_preserved() -> None:
    assert kana_to_romaji("犬・いぬ") == "犬・inu"


def test_romaji_endpoint() -> None:
    response = client.post("/api/v1/japanese/romanize", json={"text": "  ありがとう  "})

    assert response.status_code == 200
    assert response.json()["romaji"] == "arigatou"
    assert response.json()["system"] == "modified-hepburn"
