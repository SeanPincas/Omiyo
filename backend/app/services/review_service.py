"""Review activity logic without performance tracking."""

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..models.category import Category
from ..models.entry import Entry
from ..models.review_event import ReviewEvent
from ..schemas.review import ReviewEventCreate


def create_review_event(db: Session, user_id: int, payload: ReviewEventCreate) -> ReviewEvent:
    entry_exists = db.scalar(select(Entry.id).where(Entry.id == payload.entry_id, Entry.user_id == user_id))
    if entry_exists is None:
        raise ValueError("Vocabulary entry not found.")
    event = ReviewEvent(user_id=user_id, entry_id=payload.entry_id, source=payload.source.strip())
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


def record_review_events(db: Session, user_id: int, entry_ids: list[int], source: str) -> int:
    # De-duplicate cards within one session while retaining separate sessions as separate activity.
    unique_ids = set(entry_ids)
    if not unique_ids:
        return 0
    owned_ids = set(
        db.scalars(select(Entry.id).where(Entry.user_id == user_id, Entry.id.in_(unique_ids))).all()
    )
    db.add_all(
        ReviewEvent(user_id=user_id, entry_id=entry_id, source=source)
        for entry_id in owned_ids
    )
    db.commit()
    return len(owned_ids)


def list_review_history(
    db: Session, user_id: int, page: int, page_size: int, category_id: int | None
) -> tuple[list[tuple], int]:
    # History describes practice activity only; it intentionally has no performance fields.
    base = select(ReviewEvent).join(Entry, ReviewEvent.entry_id == Entry.id).where(ReviewEvent.user_id == user_id)
    if category_id is not None:
        base = base.where(Entry.category_id == category_id)
    total = db.scalar(select(func.count()).select_from(base.subquery())) or 0
    query = (
        select(ReviewEvent, Entry)
        .join(Entry, ReviewEvent.entry_id == Entry.id)
        .where(ReviewEvent.user_id == user_id)
        .order_by(ReviewEvent.reviewed_at.desc(), ReviewEvent.id.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    if category_id is not None:
        query = query.where(Entry.category_id == category_id)
    return list(db.execute(query).all()), total


def get_review_stats(db: Session, user_id: int) -> tuple[int, int, list[tuple]]:
    total_events = db.scalar(select(func.count(ReviewEvent.id)).where(ReviewEvent.user_id == user_id)) or 0
    unique_entries = db.scalar(
        select(func.count(func.distinct(ReviewEvent.entry_id))).where(ReviewEvent.user_id == user_id)
    ) or 0
    categories = db.execute(
        select(Category.id, Category.name, func.count(ReviewEvent.id))
        .join(Entry, Entry.category_id == Category.id)
        .join(ReviewEvent, ReviewEvent.entry_id == Entry.id)
        .where(ReviewEvent.user_id == user_id)
        .group_by(Category.id, Category.name)
        .order_by(Category.name)
    ).all()
    return total_events, unique_entries, list(categories)
