"""Reads and saves user preferences."""

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from ..models.user_preferences import UserPreferences
from ..schemas.preferences import PreferencesResponse, PreferencesUpdate


def get_preferences(db: Session, user_id: int) -> PreferencesResponse:
    """Return the user's choices, or the defaults when nothing was changed yet."""

    saved = db.get(UserPreferences, user_id)
    return PreferencesResponse.model_validate(saved) if saved else PreferencesResponse()


def update_preferences(db: Session, user_id: int, payload: PreferencesUpdate) -> PreferencesResponse:
    """Change only the choices that were sent, and return all of them."""

    # Two first changes at the same moment must not fail, so make the row only if it is missing.
    db.execute(insert(UserPreferences).values(user_id=user_id).on_conflict_do_nothing())
    saved = db.get_one(UserPreferences, user_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(saved, field, value)
    db.commit()
    return PreferencesResponse.model_validate(saved)
