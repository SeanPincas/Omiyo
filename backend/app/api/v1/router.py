"""Version 1 API router."""

from fastapi import APIRouter

from .auth import router as auth_router
from .categories import router as categories_router
from .character_metadata import router as character_metadata_router
from .dictionary import router as dictionary_router
from .entries import router as entries_router
from .games import router as games_router
from .health import router as health_router
from .japanese import router as japanese_router
from .practice import router as practice_router
from .preferences import router as preferences_router
from .progress import router as progress_router
from .reviews import router as reviews_router
from .to_learn import router as to_learn_router

router = APIRouter()
router.include_router(health_router, tags=["health"])
router.include_router(auth_router, tags=["authentication"])
router.include_router(categories_router, tags=["categories"])
router.include_router(character_metadata_router, tags=["character-metadata"])
router.include_router(dictionary_router, tags=["dictionary"])
router.include_router(entries_router, tags=["entries"])
router.include_router(games_router, tags=["games"])
router.include_router(japanese_router, tags=["japanese-text"])
router.include_router(practice_router, tags=["practice"])
router.include_router(preferences_router, tags=["preferences"])
router.include_router(progress_router, tags=["progress"])
router.include_router(reviews_router, tags=["reviews"])
router.include_router(to_learn_router, tags=["to-learn"])
