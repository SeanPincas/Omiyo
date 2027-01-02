"""Saves finished games and quiet practice."""

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from ..models.category import Category
from ..models.entry import Entry
from ..models.practice import PracticeAnswer, PracticeGame, QuietPractice
from ..models.review_event import ReviewEvent
from ..schemas.practice import GameCreate, QuietCreate
from .practice_rules import TURNS, rank_of


def save_game(db: Session, user_id: int, payload: GameCreate) -> PracticeGame:
    """Save the game, its turns and the activity for Home. The same game is never saved twice."""

    turns = TURNS[payload.intensity]
    right = [answer.is_right for answer in payload.answers]
    game_id = db.scalar(
        insert(PracticeGame)
        .values(
            user_id=user_id,
            key=payload.key,
            game=payload.game,
            form=payload.form,
            rank=rank_of(right, turns),
            turns=turns,
            right_turns=right.count(True),
            lives_lost=right.count(False),
        )
        .on_conflict_do_nothing(constraint="uq_practice_games_key")
        .returning(PracticeGame.id)
    )
    if game_id is not None:
        _add_answers(db, user_id, game_id, payload)
    db.commit()
    return db.scalars(
        select(PracticeGame).where(PracticeGame.user_id == user_id, PracticeGame.key == payload.key)
    ).one()


def _add_answers(db: Session, user_id: int, game_id: int, payload: GameCreate) -> None:
    # A word that was deleted during the game, or is not theirs, counts as a word from outside the journal
    asked = {answer.entry_id for answer in payload.answers} - {None}
    category_of = dict(
        db.execute(select(Entry.id, Entry.category_id).where(Entry.user_id == user_id, Entry.id.in_(asked))).all()
    )
    played = db.scalar(select(Category.id).where(Category.user_id == user_id, Category.id == payload.category_id))
    db.add_all(
        PracticeAnswer(
            game_id=game_id,
            entry_id=answer.entry_id if answer.entry_id in category_of else None,
            category_id=category_of.get(answer.entry_id, played),
            written=answer.written,
            is_right=answer.is_right,
        )
        for answer in payload.answers
    )
    db.add_all(ReviewEvent(user_id=user_id, entry_id=entry_id, source=payload.game) for entry_id in category_of)


def save_quiet_practice(db: Session, user_id: int, payload: QuietCreate) -> None:
    db.add(QuietPractice(user_id=user_id, **payload.model_dump()))
    db.commit()
