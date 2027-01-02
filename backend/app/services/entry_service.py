"""Vocabulary entry business logic."""

from sqlalchemy import ColumnElement, func, or_, select
from sqlalchemy.orm import Session

from ..models.category import Category
from ..models.entry import Entry
from ..schemas.entry import EntryCreate, EntryUpdate
from .japanese_text_service import has_japanese_text, normalize_japanese_text, suggest_entry_type
from .to_learn_service import forget_to_learn


WRITING_COLUMNS = {"kanji": Entry.kanji, "hiragana": Entry.hiragana, "katakana": Entry.katakana}


def _literal(text: str) -> str:
    """Escape the symbols that would otherwise mean "anything" in a database search."""

    return text.replace("\\", r"\\").replace("%", r"\%").replace("_", r"\_")


def create_entry(db: Session, user_id: int, payload: EntryCreate) -> Entry:
    values = payload.model_dump()
    for field in ("kanji", "hiragana", "katakana", "romaji", "meaning", "notes", "example_sentence", "example_meaning"):
        values[field] = normalize_japanese_text(values.get(field))
    if not has_japanese_text(values.get("kanji"), values.get("hiragana"), values.get("katakana")):
        raise ValueError("At least one writing field must contain Japanese text.")
    values["entry_type"] = values.get("entry_type") or suggest_entry_type(
        values.get("kanji"), values.get("hiragana"), values.get("katakana")
    )
    entry = Entry(user_id=user_id, **values)
    db.add(entry)
    forget_to_learn(db, user_id, entry.kanji, entry.hiragana, entry.katakana)
    db.commit()
    db.refresh(entry)
    return entry


def get_entry(db: Session, user_id: int, entry_id: int) -> Entry | None:
    return db.scalar(select(Entry).where(Entry.id == entry_id, Entry.user_id == user_id))


# ぁ to ゖ stand in the same order as ァ to ヶ, so アメ can be sorted beside あめ
_HIRAGANA = "".join(map(chr, range(0x3041, 0x3097)))
_KATAKANA = "".join(map(chr, range(0x30A1, 0x30F7)))


def _order(sort: str) -> list[ColumnElement]:
    if sort == "newest":
        return [Entry.created_at.desc(), Entry.id.desc()]
    if sort == "oldest":
        return [Entry.created_at, Entry.id]
    column, _, backwards = sort.partition("-")
    if column == "alphabetical":
        text = func.lower(Entry.meaning)
    elif column == "sound":
        text = func.lower(Entry.romaji).collate("C")
    else:
        # あいうえお. A kanji has no order of its own, so its kana decides, as in a dictionary.
        text = func.translate(func.coalesce(Entry.hiragana, Entry.katakana), _KATAKANA, _HIRAGANA).collate("C")
    # Words without kanji come last both ways
    without_kanji_last = [Entry.kanji.is_(None)] if column == "kanji" else []
    return [*without_kanji_last, (text.desc() if backwards else text).nulls_last(), Entry.id]


def list_entries(
    db: Session,
    user_id: int,
    search: str | None,
    category_id: int | None,
    entry_type: str | None,
    sort: str,
    page: int,
    page_size: int,
) -> tuple[list[Entry], int]:
    query = select(Entry).where(Entry.user_id == user_id)
    if search:
        term = f"%{_literal(search.strip())}%"
        query = query.where(
            or_(
                Entry.kanji.ilike(term),
                Entry.hiragana.ilike(term),
                Entry.katakana.ilike(term),
                Entry.romaji.ilike(term),
                Entry.meaning.ilike(term),
                Entry.notes.ilike(term),
                Entry.example_sentence.ilike(term),
                Entry.example_meaning.ilike(term),
            )
        )
    if category_id is not None:
        query = query.where(Entry.category_id == category_id)
    if entry_type in WRITING_COLUMNS:
        # 犬 saved with いぬ has both writings, so it belongs under both filters.
        query = query.where(WRITING_COLUMNS[entry_type].is_not(None))
    elif entry_type is not None:
        query = query.where(Entry.entry_type == entry_type)

    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    # The ID decides between equal words, so none is shown twice or skipped on the next page.
    query = query.order_by(*_order(sort))
    entries = list(db.scalars(query.offset((page - 1) * page_size).limit(page_size)).all())
    return entries, total


def find_duplicates(
    db: Session,
    user_id: int,
    kanji: str | None,
    hiragana: str | None,
    katakana: str | None,
    romaji: str | None,
    meaning: str | None,
) -> list[Entry]:
    """Find existing entries that share one or more supplied values."""

    values = [value.strip() for value in (kanji, hiragana, katakana, romaji, meaning) if value and value.strip()]
    if not values:
        return []
    conditions = [field.ilike(_literal(value)) for field, value in (
        (Entry.kanji, kanji),
        (Entry.hiragana, hiragana),
        (Entry.katakana, katakana),
        (Entry.romaji, romaji),
        (Entry.meaning, meaning),
    ) if value and value.strip()]
    return list(db.scalars(select(Entry).where(Entry.user_id == user_id, or_(*conditions))).all())


def get_entry_stats(db: Session, user_id: int) -> tuple[int, dict[str, int], list[tuple[int, str, int]]]:
    """Return totals grouped by entry type and category."""

    total = db.scalar(select(func.count(Entry.id)).where(Entry.user_id == user_id)) or 0
    type_rows = db.execute(
        select(Entry.entry_type, func.count(Entry.id))
        .where(Entry.user_id == user_id)
        .group_by(Entry.entry_type)
    ).all()
    category_rows = db.execute(
        select(Category.id, Category.name, func.count(Entry.id))
        .join(Entry, Entry.category_id == Category.id)
        .where(Entry.user_id == user_id)
        .group_by(Category.id, Category.name)
        .order_by(Category.name)
    ).all()
    return total, dict(type_rows), list(category_rows)


def update_entry(db: Session, entry: Entry, payload: EntryUpdate) -> Entry:
    values = payload.model_dump(exclude_unset=True)
    for key, value in values.items():
        setattr(entry, key, normalize_japanese_text(value) if key != "category_id" else value)
    if not has_japanese_text(entry.kanji, entry.hiragana, entry.katakana):
        raise ValueError("At least one writing field must contain Japanese text.")
    if "entry_type" not in values:
        entry.entry_type = suggest_entry_type(entry.kanji, entry.hiragana, entry.katakana)
    db.commit()
    db.refresh(entry)
    return entry
