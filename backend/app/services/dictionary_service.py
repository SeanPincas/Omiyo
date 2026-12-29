"""The dictionary: reads the JMdict file, and finds words by their sound or writing."""

import re
from collections.abc import Iterable, Iterator

from sqlalchemy import delete, insert, select
from sqlalchemy.orm import Session

from ..models.dictionary_word import DictionaryWord
from .japanese_text_service import KANJI_PATTERN, normalize_japanese_text
from .romaji_service import kana_to_romaji

MOST_WORDS = 30
MEANINGS_SHOWN = 3
LONGEST_MEANING = 60
LONGEST_WRITING = 100
MOST_COMMON_FIRST = (
    DictionaryWord.is_common.desc(),
    DictionaryWord.meanings_count.desc(),
    DictionaryWord.jmdict_id,
    DictionaryWord.id,
)
ROWS_AT_ONCE = 2000


def _common(forms: list[dict]) -> list[dict]:
    """The common forms, or the first one when none is marked as common."""

    return [form for form in forms if form["common"]] or forms[:1]


def _belongs(applies_to: list[str], text: str) -> bool:
    return "*" in applies_to or text in applies_to


def _without_notes(meaning: str) -> str:
    """Leave out what is between brackets: "cat (esp. the domestic cat)" is "cat"."""

    return re.sub(r"\s*\([^()]*\)\s*", " ", meaning).strip() or meaning


def _short_meaning(sense: dict) -> str:
    """The first few English words of a sense, such as "edge, end"."""

    words = list(dict.fromkeys(_without_notes(gloss["text"]) for gloss in sense["gloss"] if gloss["lang"] == "eng"))
    meaning = words[0] if words else ""
    for word in words[1:MEANINGS_SHOWN]:
        if len(meaning) + len(word) > LONGEST_MEANING:
            break
        meaning += f", {word}"
    return meaning[:300]


def _row(word: dict, written: str, kana: str, is_common: bool) -> dict | None:
    senses = [
        sense
        for sense in word["sense"]
        if _belongs(sense["appliesToKana"], kana) and (written == kana or _belongs(sense["appliesToKanji"], written))
    ]
    meaning = next(filter(None, map(_short_meaning, senses)), "")
    if not meaning or max(len(written), len(kana)) > LONGEST_WRITING:
        return None
    return {
        "jmdict_id": int(word["id"]),
        "written": written,
        "kana": kana,
        "sound": kana_to_romaji(kana) or "",
        "meaning": meaning,
        "has_kanji": bool(KANJI_PATTERN.search(written)),
        "is_common": is_common,
        "meanings_count": len(senses),
    }


def rows_of(word: dict) -> Iterator[dict]:
    """Turn one word of the file into a row for each way to write and say it."""

    is_common = any(form["common"] for form in word["kanji"] + word["kana"])
    for kana in _common(word["kana"]):
        writings = [form["text"] for form in _common(word["kanji"]) if _belongs(kana["appliesToKanji"], form["text"])]
        for written in writings or [kana["text"]]:
            row = _row(word, written, kana["text"], is_common)
            if row:
                yield row


def replace_dictionary(db: Session, words: Iterable[dict]) -> int:
    """Swap all words for new ones and return how many there are. When it fails, the old ones stay."""

    try:
        db.execute(delete(DictionaryWord))
        rows: list[dict] = []
        total = 0
        for word in words:
            rows.extend(rows_of(word))
            if len(rows) >= ROWS_AT_ONCE:
                db.execute(insert(DictionaryWord), rows)
                total += len(rows)
                rows = []
        if rows:
            db.execute(insert(DictionaryWord), rows)
            total += len(rows)
        if not total:
            raise ValueError("The file has no words.")
        db.commit()
    except Exception:
        db.rollback()
        raise
    return total


def is_empty(db: Session) -> bool:
    return db.scalar(select(DictionaryWord.id).limit(1)) is None


def find_words(db: Session, sound: str | None = None, writing: str | None = None) -> list[DictionaryWord]:
    """Find words that sound like this, in kana or English letters, or that are written like this."""

    query = select(DictionaryWord)
    if sound:
        query = query.where(DictionaryWord.sound == (kana_to_romaji(sound) or "").lower())
    if writing:
        query = query.where(DictionaryWord.written == normalize_japanese_text(writing))
    return list(db.scalars(query.order_by(*MOST_COMMON_FIRST).limit(MOST_WORDS)))
