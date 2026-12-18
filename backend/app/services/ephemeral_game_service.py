"""Redis-backed temporary memory-game sessions.

Only public prompts leave the backend. Expected answers and answer state stay
in Redis until completion or expiry, so the frontend cannot edit the rating.
"""

from datetime import datetime, timezone
import json
import secrets

from redis.asyncio import Redis
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from ..models.category import Category
from ..models.entry import Entry
from ..schemas.game import GameMode

GAME_TTL_SECONDS = 30 * 60


def _japanese_display(entry: Entry) -> str:
    return entry.kanji or entry.hiragana or entry.katakana or ""


def _eligible_query(mode: GameMode):
    query = select(Entry, Category.name).join(Category, Entry.category_id == Category.id)
    if mode == "reading":
        query = query.where(Entry.kanji.is_not(None), Entry.hiragana.is_not(None))
    elif mode == "romaji":
        query = query.where(
            or_(Entry.hiragana.is_not(None), Entry.katakana.is_not(None)),
            Entry.romaji.is_not(None),
        )
    return query


def _make_card(entry: Entry, category_name: str, mode: GameMode, position: int) -> dict:
    if mode == "reading":
        prompt, answer, answer_type = entry.kanji or "", entry.hiragana or "", "hiragana"
    elif mode == "romaji":
        prompt, answer, answer_type = entry.hiragana or entry.katakana or "", entry.romaji or "", "romaji"
    elif mode == "category":
        prompt, answer, answer_type = _japanese_display(entry), category_name, "category"
    else:
        prompt, answer, answer_type = _japanese_display(entry), entry.meaning, "meaning"
    return {
        "position": position,
        "entry_id": entry.id,
        "prompt": prompt,
        "answer": answer,
        "answer_type": answer_type,
        "answered": False,
        "correct": False,
    }


def _session_key(session_id: str) -> str:
    return f"omiyo:game:{session_id}"


def _public_cards(cards: list[dict]) -> list[dict]:
    # Never include expected answers or correctness flags in the client response.
    return [
        {
            "position": card["position"],
            "entry_id": card["entry_id"],
            "prompt": card["prompt"],
            "answer_type": card["answer_type"],
        }
        for card in cards
    ]


async def create_game_session(
    db: Session, redis: Redis, user_id: int, category_id: int | None, mode: GameMode, question_count: int
) -> tuple[str, list[dict]]:
    # Read only the current user's entries; game state is never persisted in PostgreSQL.
    query = _eligible_query(mode).where(Entry.user_id == user_id)
    if category_id is not None:
        query = query.where(Entry.category_id == category_id)
    candidates = list(db.execute(query).all())
    if not candidates:
        raise ValueError("No vocabulary entries are available for this game mode and category.")

    selected = secrets.SystemRandom().sample(candidates, min(question_count, len(candidates)))
    cards = [_make_card(entry, category_name, mode, position) for position, (entry, category_name) in enumerate(selected)]
    session_id = secrets.token_urlsafe(32)
    session = {
        "user_id": user_id,
        "game_mode": mode,
        "category_id": category_id,
        "cards": cards,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await redis.set(_session_key(session_id), json.dumps(session, ensure_ascii=False), ex=GAME_TTL_SECONDS)
    return session_id, _public_cards(cards)


async def _load_session(redis: Redis, session_id: str, user_id: int) -> tuple[str, dict]:
    if not session_id or len(session_id) > 200:
        raise ValueError("Invalid game session.")
    raw = await redis.get(_session_key(session_id))
    if raw is None:
        raise ValueError("Game session expired or not found.")
    session = json.loads(raw)
    if session.get("user_id") != user_id or session.get("completed"):
        raise ValueError("Invalid game session.")
    return _session_key(session_id), session


def _normalize_answer(value: str) -> str:
    return " ".join(value.strip().casefold().split())


async def answer_game(redis: Redis, session_id: str, user_id: int, position: int, answer: str) -> tuple[int, int]:
    key, session = await _load_session(redis, session_id, user_id)
    # A short Redis lock prevents two simultaneous submissions from overwriting one another.
    async with redis.lock(f"{key}:lock", timeout=5, blocking_timeout=2):
        raw = await redis.get(key)
        if raw is None:
            raise ValueError("Game session expired or not found.")
        session = json.loads(raw)
        card = next((item for item in session["cards"] if item["position"] == position), None)
        if card is None:
            raise ValueError("Game question not found.")
        if card["answered"]:
            raise ValueError("This game question has already been answered.")
        card["answered"] = True
        card["correct"] = _normalize_answer(answer) == _normalize_answer(card["answer"])
        await redis.set(key, json.dumps(session, ensure_ascii=False), ex=GAME_TTL_SECONDS)
        answered = sum(item["answered"] for item in session["cards"])
        return answered, len(session["cards"]) - answered


def rating_for(cards: list[dict]) -> str:
    """Return a qualitative rating without exposing a numeric score."""

    if not cards:
        return "E"
    ratio = sum(bool(card.get("correct")) for card in cards) / len(cards)
    if ratio >= 0.9:
        return "S"
    if ratio >= 0.8:
        return "A"
    if ratio >= 0.7:
        return "B"
    if ratio >= 0.6:
        return "C"
    if ratio >= 0.4:
        return "D"
    return "E"


async def complete_game(redis: Redis, session_id: str, user_id: int) -> tuple[str, list[dict], list[int]]:
    key, session = await _load_session(redis, session_id, user_id)
    async with redis.lock(f"{key}:lock", timeout=5, blocking_timeout=2):
        raw = await redis.get(key)
        if raw is None:
            raise ValueError("Game session expired or not found.")
        session = json.loads(raw)
        cards = session["cards"]
        if not all(card["answered"] for card in cards):
            raise ValueError("Answer all game questions before completing the session.")
        rating = rating_for(cards)
        review_items = [
            {"entry_id": card["entry_id"], "prompt": card["prompt"], "answer": card["answer"]}
            for card in cards
            if not card["correct"]
        ]
        # Delete before returning so the same temporary session cannot be replayed.
        await redis.delete(key)
        return rating, review_items, [card["entry_id"] for card in cards]


def public_cards(cards: list[dict]) -> list[dict]:
    """Compatibility helper used by tests and callers that already have cards."""

    return _public_cards(cards)
