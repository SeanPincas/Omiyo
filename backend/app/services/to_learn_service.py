"""The To learn list: words for later."""

from collections.abc import Iterable

from sqlalchemy import ColumnElement, delete, func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from ..models.entry import Entry
from ..models.to_learn_word import ToLearnWord
from ..schemas.to_learn import ToLearnCreate


def _same_word(
    table: type[Entry] | type[ToLearnWord], user_id: int, kanji: str | None, hiragana: str | None, katakana: str | None
) -> list[ColumnElement[bool]]:
    """Written and said the same. An empty writing only equals an empty one."""

    return [
        table.user_id == user_id,
        table.kanji.is_not_distinct_from(kanji),
        table.hiragana.is_not_distinct_from(hiragana),
        table.katakana.is_not_distinct_from(katakana),
    ]


def list_to_learn(db: Session, user_id: int, page: int, page_size: int) -> tuple[list[ToLearnWord], int]:
    """The newest words first, and how many there are."""

    mine = ToLearnWord.user_id == user_id
    total = db.scalar(select(func.count(ToLearnWord.id)).where(mine)) or 0
    query = select(ToLearnWord).where(mine).order_by(ToLearnWord.created_at.desc(), ToLearnWord.id.desc())
    return list(db.scalars(query.offset((page - 1) * page_size).limit(page_size))), total


def add_to_learn(db: Session, user_id: int, words: Iterable[ToLearnCreate]) -> list[ToLearnWord]:
    """Save the words and return the new ones. Words that are in the list or the journal are left out."""

    added: list[ToLearnWord] = []
    for word in words:
        if db.scalar(
            select(Entry.id).where(*_same_word(Entry, user_id, word.kanji, word.hiragana, word.katakana)).limit(1)
        ):
            continue
        new = db.scalar(
            insert(ToLearnWord)
            .values(user_id=user_id, **word.model_dump())
            .on_conflict_do_nothing(constraint="uq_to_learn_words_word")
            .returning(ToLearnWord)
        )
        if new:
            added.append(new)
    db.commit()
    return added


def get_to_learn(db: Session, user_id: int, word_id: int) -> ToLearnWord | None:
    return db.scalar(select(ToLearnWord).where(ToLearnWord.id == word_id, ToLearnWord.user_id == user_id))


def forget_to_learn(
    db: Session, user_id: int, kanji: str | None, hiragana: str | None, katakana: str | None
) -> None:
    """Take a word off the list, because it is going into the journal. The caller commits both together."""

    db.execute(delete(ToLearnWord).where(*_same_word(ToLearnWord, user_id, kanji, hiragana, katakana)))
