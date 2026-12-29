"""Dictionary routes."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from ...database import get_db
from ...dependencies import get_current_user
from ...models.dictionary_word import DictionaryWord
from ...schemas.dictionary import DictionaryWordResponse
from ...services.dictionary_service import find_words, is_empty

router = APIRouter(prefix="/dictionary", dependencies=[Depends(get_current_user)])


@router.get("/words", response_model=list[DictionaryWordResponse])
def get_words(
    sound: str | None = Query(default=None, min_length=1, max_length=100),
    writing: str | None = Query(default=None, min_length=1, max_length=100),
    db: Session = Depends(get_db),
) -> list[DictionaryWord]:
    """Find words by sound (はし or hashi) or by writing (橋)."""

    if not sound and not writing:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Give a sound or a writing.")
    words = find_words(db, sound, writing)
    # "Not found" would be wrong while there is nothing to search in yet
    if not words and is_empty(db):
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "The dictionary is not ready yet.")
    return words
