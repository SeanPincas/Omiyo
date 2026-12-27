"""Signed-in user route. Clerk handles sign-up, sign-in and sign-out."""

from fastapi import APIRouter, Depends

from ...dependencies import get_current_user
from ...models.user import User
from ...schemas.auth import UserResponse

router = APIRouter(prefix="/auth")


@router.get("/me", response_model=UserResponse)
def me(current_user: User = Depends(get_current_user)) -> User:
    """Return the currently signed-in user."""

    return current_user
