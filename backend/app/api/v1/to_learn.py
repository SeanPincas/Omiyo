"""Routes for the To learn list. Saving the word as an entry takes it off the list."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from ...database import get_db
from ...dependencies import get_current_user
from ...models.to_learn_word import ToLearnWord
from ...models.user import User
from ...schemas.to_learn import ToLearnCreateMany, ToLearnListResponse, ToLearnResponse
from ...services.category_service import get_category
from ...services.to_learn_service import add_to_learn, get_to_learn, list_to_learn

router = APIRouter(prefix="/to-learn")


@router.get("", response_model=ToLearnListResponse)
def get_words(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ToLearnListResponse:
    words, total = list_to_learn(db, current_user.id, page, page_size)
    return ToLearnListResponse(items=words, total=total, page=page, page_size=page_size)


@router.post("", response_model=list[ToLearnResponse], status_code=status.HTTP_201_CREATED)
def add_words(
    payload: ToLearnCreateMany,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[ToLearnWord]:
    for category_id in {word.category_id for word in payload.words} - {None}:
        if get_category(db, current_user.id, category_id) is None:
            raise HTTPException(status_code=404, detail="Category not found.")
    return add_to_learn(db, current_user.id, payload.words)


@router.delete("/{word_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_word(
    word_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    word = get_to_learn(db, current_user.id, word_id)
    if word is None:
        raise HTTPException(status_code=404, detail="Word not found.")
    db.delete(word)
    db.commit()
