"""Deterministic Japanese text analysis routes."""

from fastapi import APIRouter

from ...schemas.japanese_text import JapaneseTextAnalysisRequest, JapaneseTextAnalysisResponse
from ...schemas.romaji import RomajiRequest, RomajiResponse
from ...services.japanese_text_service import detect_script, detect_scripts, normalize_japanese_text
from ...services.romaji_service import kana_to_romaji

router = APIRouter(prefix="/japanese")


@router.post("/analyze", response_model=JapaneseTextAnalysisResponse)
def analyze_text(payload: JapaneseTextAnalysisRequest) -> JapaneseTextAnalysisResponse:
    """Analyze writing systems without calling an external service."""

    normalized = normalize_japanese_text(payload.text) or ""
    return JapaneseTextAnalysisResponse(
        original=payload.text,
        normalized=normalized,
        script=detect_script(normalized),
        scripts=sorted(detect_scripts(normalized)),
    )


@router.post("/romanize", response_model=RomajiResponse)
def romanize_text(payload: RomajiRequest) -> RomajiResponse:
    """Convert kana to romaji without changing kanji or user data."""

    normalized = normalize_japanese_text(payload.text) or ""
    return RomajiResponse(
        original=payload.text,
        normalized=normalized,
        romaji=kana_to_romaji(normalized) or "",
    )
