"""Authentication API routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ...dependencies import get_current_user
from ...models.user import User
from ...schemas.auth import LoginRequest, TokenResponse, UserCreate, UserResponse
from ...security import create_access_token
from ...services.auth_service import authenticate_user, create_user, get_user_by_email
from ...services.category_service import create_default_categories
from ...database import get_db

router = APIRouter(prefix="/auth")


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(payload: UserCreate, db: Session = Depends(get_db)) -> TokenResponse:
    """Register a user and return an access token."""

    if get_user_by_email(db, payload.email):
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    user = create_user(db, payload)
    create_default_categories(db, user.id)
    return TokenResponse(access_token=create_access_token(user.id), user=user)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    """Authenticate a user and return an access token."""

    user = authenticate_user(db, payload.email, payload.password)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return TokenResponse(access_token=create_access_token(user.id), user=user)


@router.get("/me", response_model=UserResponse)
def me(current_user: User = Depends(get_current_user)) -> User:
    """Return the currently authenticated user."""

    return current_user


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(current_user: User = Depends(get_current_user)) -> None:
    """End a client-side JWT session.

    JWTs are stateless in this first version. The client must discard its token;
    server-side token revocation can be added later if required.
    """

    del current_user
