"""Progress route for the Home page."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ...database import get_db
from ...dependencies import get_current_user
from ...models.user import User
from ...schemas.progress import ProgressResponse
from ...services.progress_service import get_progress

router = APIRouter(prefix="/progress")


@router.get("", response_model=ProgressResponse)
def read_progress(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> ProgressResponse:
    return get_progress(db, current_user.id)
