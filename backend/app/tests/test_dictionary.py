"""Tests for the dictionary: reading the JMdict file, and finding words."""

import io
import json
import zipfile

import pytest

from app.database import SessionLocal
from app.dictionary_startup import fill_when_empty
from app.services import dictionary_file
from app.services.dictionary_file import FILE_NAME, date_of, words_in
from app.services.dictionary_service import replace_dictionary, rows_of

WORDS = "/api/v1/dictionary/words"


def form(text: str, common: bool = True, applies_to: tuple[str, ...] = ("*",)) -> dict:
    return {"text": text, "common": common, "tags": [], "appliesToKanji": list(applies_to)}


def sense(*meanings: str, kanji: tuple[str, ...] = ("*",)) -> dict:
    return {
        "appliesToKanji": list(kanji),
        "appliesToKana": ["*"],
        "gloss": [{"lang": "eng", "text": meaning} for meaning in meanings],
    }


def word(number: int, kanji: list[dict], kana: list[dict], *senses: dict) -> dict:
    return {"id": str(number), "kanji": kanji, "kana": kana, "sense": list(senses)}


BRIDGE = word(1, [form("橋")], [form("はし")], sense("bridge"), sense("pons"))
CHOPSTICKS = word(2, [form("箸"), form("筯", common=False)], [form("はし")], sense("chopsticks"))
POPULAR = word(3, [form("人気")], [form("にんき"), form("ひとけ")], sense("popularity"))
COFFEE = word(4, [], [form("コーヒー")], sense("coffee"))


@pytest.fixture
def dictionary():
    with SessionLocal() as db:
        replace_dictionary(db, [CHOPSTICKS, BRIDGE, POPULAR, COFFEE])


def found(client, user, **query) -> list[tuple[str, str]]:
    response = client.get(WORDS, params=query, headers=user)
    assert response.status_code == 200
    return [(item["written"], item["kana"]) for item in response.json()]


@pytest.mark.parametrize("sound", ["はし", "ハシ", "hashi", "Hashi"])
def test_a_sound_gives_every_word_with_it(client, user, dictionary, sound) -> None:
    assert found(client, user, sound=sound) == [("橋", "はし"), ("箸", "はし")]


def test_a_long_sound_finds_katakana(client, user, dictionary) -> None:
    assert found(client, user, sound="こおひい") == [("コーヒー", "コーヒー")]


def test_a_writing_gives_every_way_to_say_it(client, user, dictionary) -> None:
    assert found(client, user, writing="人気") == [("人気", "にんき"), ("人気", "ひとけ")]
    assert found(client, user, writing="猫") == []


def test_it_needs_a_question_and_a_signed_in_user(client, user) -> None:
    assert client.get(WORDS, headers=user).status_code == 422
    assert client.get(WORDS, params={"sound": "はし"}).status_code == 401


def test_a_new_file_replaces_the_old_words(client, user, dictionary) -> None:
    with SessionLocal() as db:
        assert replace_dictionary(db, [BRIDGE]) == 1
        assert replace_dictionary(db, [BRIDGE]) == 1
    assert found(client, user, sound="はし") == [("橋", "はし")]


@pytest.mark.parametrize("broken", [[], [BRIDGE, {"id": "9"}]])
def test_a_broken_file_keeps_the_old_words(client, user, dictionary, broken) -> None:
    with SessionLocal() as db, pytest.raises((KeyError, ValueError)):
        replace_dictionary(db, broken)
    assert len(found(client, user, sound="はし")) == 2


def test_only_forms_and_meanings_that_belong_together() -> None:
    mixed = word(
        5,
        [form("上"), form("表")],
        [form("うえ", applies_to=("上",)), form("おもて", applies_to=("表",))],
        sense("above", kanji=("上",)),
        sense("surface", kanji=("表",)),
    )
    assert [(row["written"], row["kana"], row["meaning"]) for row in rows_of(mixed)] == [
        ("上", "うえ", "above"),
        ("表", "おもて", "surface"),
    ]


def test_a_meaning_stays_short() -> None:
    long = word(6, [], [form("あ")], sense("one", "two", "three", "four"), sense("another"))
    assert next(rows_of(long))["meaning"] == "one, two, three"


def test_a_meaning_has_no_notes_between_brackets() -> None:
    cat = word(7, [], [form("ねこ")], sense("cat (esp. the domestic cat)", "(a) shamisen"))
    assert next(rows_of(cat))["meaning"] == "cat, shamisen"


def test_common_words_come_first(client, user) -> None:
    rare = word(1, [form("八白", common=False)], [form("はし", common=False)], sense("one"), sense("two"), sense("three"))
    with SessionLocal() as db:
        replace_dictionary(db, [rare, CHOPSTICKS])
    assert found(client, user, sound="はし") == [("箸", "はし"), ("八白", "はし")]


def test_the_file_is_read_one_word_at_a_time() -> None:
    text = '{"version":"3.6.1","dictDate":"2026-12-22","words":[\n{"id":"1"},\n{"id":"2","kana":[{"text":"あ"}]}\n]}'
    assert [item["id"] for item in words_in(text)] == ["1", "2"]
    assert date_of(text) == "2026-12-22"


def test_the_full_file_is_chosen() -> None:
    assert FILE_NAME.fullmatch("jmdict-eng-3.6.1+20261222123456.json.zip")
    assert not FILE_NAME.fullmatch("jmdict-eng-common-3.6.1+20261222123456.json.zip")


@pytest.fixture
def local_file(tmp_path, monkeypatch):
    """A small JMdict file in place of the real one."""

    path = tmp_path / "words.zip"
    packed = io.BytesIO()
    with zipfile.ZipFile(packed, "w") as archive:
        archive.writestr("words.json", json.dumps({"words": [BRIDGE, COFFEE]}, ensure_ascii=False))
    path.write_bytes(packed.getvalue())
    monkeypatch.setattr(dictionary_file, "LOCAL_FILE", path)


def test_an_empty_dictionary_says_so_and_fills_itself(client, user, local_file) -> None:
    assert client.get(WORDS, params={"sound": "はし"}, headers=user).status_code == 503
    fill_when_empty()
    assert found(client, user, sound="はし") == [("橋", "はし")]


def test_a_filled_dictionary_is_left_alone(client, user, dictionary, local_file) -> None:
    fill_when_empty()
    assert len(found(client, user, sound="はし")) == 2


def test_without_a_file_the_api_still_works(client, user, monkeypatch, tmp_path) -> None:
    def no_internet() -> None:
        raise OSError("No internet")

    monkeypatch.setattr(dictionary_file, "LOCAL_FILE", tmp_path / "nothing.zip")
    monkeypatch.setattr(dictionary_file, "download", no_internet)
    fill_when_empty()
    assert client.get(WORDS, params={"sound": "はし"}, headers=user).status_code == 503
