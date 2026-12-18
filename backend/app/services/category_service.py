"""Category business logic."""

import re

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..models.category import Category
from ..schemas.category import CategoryCreate, CategoryUpdate

DEFAULT_CATEGORY_NAMES = (
    "Daily Life",
    "Communication",
    "Food & Drinks",
    "Animals",
    "Nature & Environment",
    "Travel & Transportation",
    "Home & Family",
    "School & Work",
    "Culture",
    "Science & Technology",
)


def make_slug(name: str) -> str:
    """Create a stable URL-friendly slug while preserving Japanese characters."""

    slug = re.sub(r"[^\w\s-]", "", name.lower(), flags=re.UNICODE)
    slug = re.sub(r"[-\s]+", "-", slug).strip("-")
    return slug or "category"


def unique_slug(db: Session, user_id: int, name: str, exclude_id: int | None = None) -> str:
    """Return a user-unique category slug."""

    base = make_slug(name)
    slug = base
    suffix = 2
    while True:
        query = select(Category.id).where(Category.user_id == user_id, Category.slug == slug)
        if exclude_id is not None:
            query = query.where(Category.id != exclude_id)
        if db.scalar(query) is None:
            return slug
        slug = f"{base}-{suffix}"
        suffix += 1


def list_categories(db: Session, user_id: int) -> list[Category]:
    return list(db.scalars(select(Category).where(Category.user_id == user_id).order_by(Category.name)).all())


def create_category(db: Session, user_id: int, payload: CategoryCreate) -> Category:
    category = Category(
        user_id=user_id,
        name=payload.name,
        slug=unique_slug(db, user_id, payload.name),
        description=payload.description,
        color=payload.color,
        icon=payload.icon,
    )
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


def create_default_categories(db: Session, user_id: int) -> None:
    """Seed the ready-made categories for a newly registered user."""

    for name in DEFAULT_CATEGORY_NAMES:
        db.add(Category(user_id=user_id, name=name, slug=make_slug(name)))
    db.commit()


def get_category(db: Session, user_id: int, category_id: int) -> Category | None:
    return db.scalar(select(Category).where(Category.id == category_id, Category.user_id == user_id))


def update_category(db: Session, category: Category, payload: CategoryUpdate) -> Category:
    values = payload.model_dump(exclude_unset=True)
    if "name" in values:
        category.name = values.pop("name")
        category.slug = unique_slug(db, category.user_id, category.name, exclude_id=category.id)
    for key, value in values.items():
        setattr(category, key, value)
    db.commit()
    db.refresh(category)
    return category
