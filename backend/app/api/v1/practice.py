"""Routes for the Practice page: finished games, quiet practice, and the numbers."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from ...database import get_db
from ...dependencies import get_current_user
from ...models.practice import PracticeGame
from ...models.user import User
from ...schemas.practice import GameCreate, GameSaved, PracticeStats, QuietCreate
from ...services.practice_service import save_game, save_quiet_practice
from ...services.practice_stats_service import get_practice_stats

router = APIRouter(prefix="/practice")


@router.post("/games", response_model=GameSaved, status_code=status.HTTP_201_CREATED)
def add_game(
    payload: GameCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PracticeGame:
    return save_game(db, current_user.id, payload)


@router.post("/quiet", status_code=status.HTTP_204_NO_CONTENT)
def add_quiet_practice(
    payload: QuietCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    save_quiet_practice(db, current_user.id, payload)


@router.get("/stats", response_model=PracticeStats)
def read_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> PracticeStats:
    return get_practice_stats(db, current_user.id)
