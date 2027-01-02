"""Vocabulary entry CRUD, search, and filtering routes."""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from ...database import get_db
from ...dependencies import get_current_user
from ...models.entry import Entry
from ...models.user import User
from ...schemas.entry import EntryCreate, EntryListResponse, EntryResponse, EntryUpdate
from ...schemas.stats import CategoryCount, EntryStatsResponse
from ...services.category_service import get_category
from ...services.entry_service import (
    create_entry,
    find_duplicates,
    get_entry,
    get_entry_stats,
    list_entries,
    update_entry,
)

WordSort = Literal[
    "newest",
    "oldest",
    "alphabetical",
    "alphabetical-backwards",
    "kanji",
    "kanji-backwards",
    "kana",
    "kana-backwards",
    "sound",
    "sound-backwards",
]

router = APIRouter(prefix="/entries")


@router.get("", response_model=EntryListResponse)
def get_entries(
    search: str | None = None,
    category_id: int | None = None,
    entry_type: Literal["kanji", "hiragana", "katakana", "mixed"] | None = None,
    sort: WordSort = "newest",
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> EntryListResponse:
    entries, total = list_entries(
        db, current_user.id, search, category_id, entry_type, sort, page, page_size
    )
    return EntryListResponse(items=entries, total=total, page=page, page_size=page_size)


@router.get("/stats", response_model=EntryStatsResponse)
def get_stats(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> EntryStatsResponse:
    total, by_entry_type, category_rows = get_entry_stats(db, current_user.id)
    return EntryStatsResponse(
        total=total,
        by_entry_type=by_entry_type,
        by_category=[
            CategoryCount(category_id=category_id, category_name=name, count=count)
            for category_id, name, count in category_rows
        ],
    )


@router.get("/duplicates", response_model=list[EntryResponse])
def get_duplicates(
    kanji: str | None = None,
    hiragana: str | None = None,
    katakana: str | None = None,
    romaji: str | None = None,
    meaning: str | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Entry]:
    if not any((kanji, hiragana, katakana, romaji, meaning)):
        raise HTTPException(status_code=422, detail="Provide at least one value to check for duplicates.")
    return find_duplicates(db, current_user.id, kanji, hiragana, katakana, romaji, meaning)


@router.post("", response_model=EntryResponse, status_code=status.HTTP_201_CREATED)
def add_entry(
    payload: EntryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Entry:
    if get_category(db, current_user.id, payload.category_id) is None:
        raise HTTPException(status_code=404, detail="Category not found.")
    try:
        return create_entry(db, current_user.id, payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.get("/{entry_id}", response_model=EntryResponse)
def get_one_entry(
    entry_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Entry:
    entry = get_entry(db, current_user.id, entry_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Vocabulary entry not found.")
    return entry


@router.patch("/{entry_id}", response_model=EntryResponse)
def edit_entry(
    entry_id: int,
    payload: EntryUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Entry:
    entry = get_entry(db, current_user.id, entry_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Vocabulary entry not found.")
    if payload.category_id is not None and get_category(db, current_user.id, payload.category_id) is None:
        raise HTTPException(status_code=404, detail="Category not found.")
    try:
        return update_entry(db, entry, payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_entry(
    entry_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    entry = get_entry(db, current_user.id, entry_id)
    if entry is None:
        raise HTTPException(status_code=404, detail="Vocabulary entry not found.")
    db.delete(entry)
    db.commit()
