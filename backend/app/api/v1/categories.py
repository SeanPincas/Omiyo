"""Category CRUD routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ...database import get_db
from ...dependencies import get_current_user
from ...models.category import Category
from ...models.user import User
from ...schemas.category import CategoryCreate, CategoryResponse, CategoryUpdate
from ...services.category_service import (
    create_category,
    get_category,
    list_categories,
    update_category,
)

router = APIRouter(prefix="/categories")


@router.get("", response_model=list[CategoryResponse])
def get_categories(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> list[Category]:
    return list_categories(db, current_user.id)


@router.post("", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def add_category(
    payload: CategoryCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Category:
    return create_category(db, current_user.id, payload)


@router.get("/{category_id}", response_model=CategoryResponse)
def get_one_category(
    category_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Category:
    category = get_category(db, current_user.id, category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found.")
    return category


@router.patch("/{category_id}", response_model=CategoryResponse)
def edit_category(
    category_id: int,
    payload: CategoryUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Category:
    category = get_category(db, current_user.id, category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found.")
    return update_category(db, category, payload)


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_category(
    category_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    category = get_category(db, current_user.id, category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found.")
    if category.entries:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Move or delete the category entries before deleting this category.",
        )
    db.delete(category)
    db.commit()
