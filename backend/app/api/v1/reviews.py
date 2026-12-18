"""Review activity routes."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from ...database import get_db
from ...dependencies import get_current_user
from ...models.user import User
from ...schemas.review import (
    CategoryReviewStat,
    ReviewEventCreate,
    ReviewHistoryItem,
    ReviewHistoryResponse,
    ReviewStatsResponse,
)
from ...services.review_service import create_review_event, get_review_stats, list_review_history

router = APIRouter(prefix="/reviews")


def _history_item(event, entry) -> ReviewHistoryItem:
    return ReviewHistoryItem(
        entry_id=entry.id,
        category_id=entry.category_id,
        kanji=entry.kanji,
        hiragana=entry.hiragana,
        katakana=entry.katakana,
        romaji=entry.romaji,
        meaning=entry.meaning,
        source=event.source,
        reviewed_at=event.reviewed_at,
    )


@router.post("/events", status_code=status.HTTP_201_CREATED)
def add_review_event(
    payload: ReviewEventCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> dict[str, int | str]:
    try:
        event = create_review_event(db, current_user.id, payload)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return {"id": event.id, "entry_id": event.entry_id, "source": event.source}


@router.get("/history", response_model=ReviewHistoryResponse)
def review_history(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    category_id: int | None = Query(default=None, gt=0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ReviewHistoryResponse:
    rows, total = list_review_history(db, current_user.id, page, page_size, category_id)
    return ReviewHistoryResponse(
        items=[_history_item(event, entry) for event, entry in rows],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/stats", response_model=ReviewStatsResponse)
def review_stats(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> ReviewStatsResponse:
    total_events, unique_entries, categories = get_review_stats(db, current_user.id)
    return ReviewStatsResponse(
        total_events=total_events,
        unique_entries=unique_entries,
        categories=[
            CategoryReviewStat(category_id=category_id, category_name=name, event_count=count)
            for category_id, name, count in categories
        ],
    )
