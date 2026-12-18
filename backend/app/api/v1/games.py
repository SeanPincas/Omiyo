"""Temporary memory-game routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from redis.asyncio import Redis
from sqlalchemy.orm import Session

from ...database import get_db
from ...dependencies import get_current_user
from ...models.user import User
from ...schemas.game import (
    GameAnswerRequest,
    GameAnswerResponse,
    GameCompletionResponse,
    GameReviewItem,
    GameSessionCreate,
    GameSessionResponse,
)
from ...services.category_service import get_category
from ...services.ephemeral_game_service import (
    GAME_TTL_SECONDS,
    answer_game,
    complete_game,
    create_game_session,
)
from ...services.review_service import record_review_events

router = APIRouter(prefix="/games")


async def get_game_redis():
    """Create the Redis client used for temporary game state."""

    from ...config import get_settings

    settings = get_settings()
    if not settings.redis_url:
        raise HTTPException(status_code=503, detail="Memory-game storage is not configured.")
    redis = Redis.from_url(settings.redis_url, decode_responses=True)
    try:
        yield redis
    finally:
        await redis.aclose()


@router.post("/sessions", response_model=GameSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_session(
    payload: GameSessionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    redis: Redis = Depends(get_game_redis),
) -> GameSessionResponse:
    if payload.category_id is not None and get_category(db, current_user.id, payload.category_id) is None:
        raise HTTPException(status_code=404, detail="Category not found.")
    try:
        session_id, cards = await create_game_session(
            db, redis, current_user.id, payload.category_id, payload.game_mode, payload.question_count
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return GameSessionResponse(
        session_id=session_id,
        game_mode=payload.game_mode,
        cards=cards,
        expires_in_seconds=GAME_TTL_SECONDS,
    )


@router.post("/sessions/{session_id}/answers", response_model=GameAnswerResponse)
async def answer_session(
    session_id: str,
    payload: GameAnswerRequest,
    current_user: User = Depends(get_current_user),
    redis: Redis = Depends(get_game_redis),
) -> GameAnswerResponse:
    try:
        answered_count, remaining_count = await answer_game(
            redis, session_id, current_user.id, payload.position, payload.answer
        )
    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return GameAnswerResponse(
        position=payload.position,
        answered_count=answered_count,
        remaining_count=remaining_count,
    )


@router.post("/sessions/{session_id}/complete", response_model=GameCompletionResponse)
async def complete_session(
    session_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
    redis: Redis = Depends(get_game_redis),
) -> GameCompletionResponse:
    try:
        rating, review_items, entry_ids = await complete_game(redis, session_id, current_user.id)
    except (ValueError, TypeError) as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    record_review_events(db, current_user.id, entry_ids, "memory_game")
    message = {
        "S": "Excellent recall.",
        "A": "Strong progress.",
        "B": "Good progress.",
        "C": "You are building recall.",
        "D": "A little more review will help.",
        "E": "Let’s take another gentle look at these words.",
    }[rating]
    return GameCompletionResponse(
        rating=rating,
        review_items=[GameReviewItem(**item) for item in review_items],
        message=message,
    )
