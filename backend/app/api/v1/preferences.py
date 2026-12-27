"""User preference routes."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ...database import get_db
from ...dependencies import get_current_user
from ...models.user import User
from ...schemas.preferences import PreferencesResponse, PreferencesUpdate
from ...services.preferences_service import get_preferences, update_preferences

router = APIRouter(prefix="/preferences")


@router.get("", response_model=PreferencesResponse)
def read_preferences(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> PreferencesResponse:
    return get_preferences(db, current_user.id)


@router.patch("", response_model=PreferencesResponse)
def change_preferences(
    payload: PreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> PreferencesResponse:
    return update_preferences(db, current_user.id, payload)
