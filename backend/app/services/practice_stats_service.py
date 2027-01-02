"""Works out the numbers on the Practice page."""

from collections import Counter
from collections.abc import Iterable
from datetime import datetime, timedelta, timezone
from itertools import takewhile
from typing import get_args

from sqlalchemy import Integer, case, cast, func, select
from sqlalchemy.orm import Session

from ..models.category import Category
from ..models.entry import Entry
from ..models.practice import PracticeAnswer, PracticeGame, QuietPractice
from ..schemas.practice import BestOfGame, Game, LastGame, PracticeStats, PracticeWord
from .japanese_text_service import KANJI_PATTERN
from .practice_rules import RANKS, is_win
from .progress_service import HIRAGANA, KATAKANA, known_letters

LAST_GAMES = 10
WORDS = 10
# So many right answers and a letter is mastered. For a word they have to be in a row.
RIGHT_TO_MASTER = 3
MISSED_WITHIN = timedelta(days=30)
# With fewer right answers than this, a category says nothing yet.
RIGHT_FOR_BEST_CATEGORY = 5


def get_practice_stats(db: Session, user_id: int, now: datetime | None = None) -> PracticeStats:
    # The newest game first
    games = db.execute(
        select(PracticeGame.game, PracticeGame.rank)
        .where(PracticeGame.user_id == user_id)
        .order_by(PracticeGame.played_at.desc(), PracticeGame.id.desc())
    ).all()
    right_words = db.execute(
        select(PracticeAnswer.written, func.count())
        .join(PracticeGame)
        .where(PracticeGame.user_id == user_id, PracticeAnswer.is_right)
        .group_by(PracticeAnswer.written)
    ).all()
    quiet = dict(
        db.execute(
            select(QuietPractice.kind, func.count())
            .where(QuietPractice.user_id == user_id)
            .group_by(QuietPractice.kind)
        ).all()
    )
    categories = _best_categories(db, user_id)
    letters = letters_practiced(right_words)
    mastered = [letter for letter, times in letters.items() if times >= RIGHT_TO_MASTER]
    right, answered = db.execute(
        select(func.count().filter(PracticeAnswer.is_right), func.count())
        .select_from(PracticeAnswer)
        .join(PracticeGame)
        .where(PracticeGame.user_id == user_id)
    ).one()
    see_again, know_well = _words(db, user_id, now or datetime.now(timezone.utc))

    return PracticeStats(
        last_games=[LastGame(game=game, rank=rank) for game, rank in reversed(games[:LAST_GAMES])],
        best=[
            BestOfGame(
                game=name,
                rank=min((rank for game, rank in games if game == name), key=RANKS.index, default=None),
                category=categories[name].name if name in categories else None,
                category_icon=categories[name].icon if name in categories else None,
            )
            for name in get_args(Game)
        ],
        see_again=see_again,
        know_well=know_well,
        hiragana_percent=mastered_percent(mastered, HIRAGANA),
        katakana_percent=mastered_percent(mastered, KATAKANA),
        letters_mastered=mastered,
        letters_started=[letter for letter, times in letters.items() if times < RIGHT_TO_MASTER],
        kanji=mastered_kanji(right_words),
        perfect_wins=sum(rank == "S" for _, rank in games),
        games_played=len(games),
        wins_in_a_row=len(list(takewhile(is_win, (rank for _, rank in games)))),
        right_percent=right * 100 // answered if answered else None,
        not_practiced=db.scalar(
            select(func.count())
            .select_from(Entry)
            .where(
                Entry.user_id == user_id,
                ~select(PracticeAnswer.id).where(PracticeAnswer.entry_id == Entry.id).exists(),
            )
        )
        or 0,
        kanji_drawn=quiet.get("drawing", 0),
        words_in_order=quiet.get("scramble", 0),
        last_omikuji=db.scalar(
            select(QuietPractice.result)
            .where(QuietPractice.user_id == user_id, QuietPractice.kind == "omikuji")
            .order_by(QuietPractice.id.desc())
            .limit(1)
        ),
    )


def letters_practiced(right_words: Iterable[tuple[str, int]]) -> dict[str, int]:
    """In how many right answers each kana was, in the order of the alphabet."""

    times: Counter[str] = Counter()
    for written, count in right_words:
        for letter in known_letters([written], HIRAGANA + KATAKANA):
            times[letter] += count
    return {letter: times[letter] for letter in HIRAGANA + KATAKANA if times[letter]}


def mastered_percent(mastered: list[str], alphabet: str) -> int:
    """How much of the alphabet is mastered.

    を and ヲ are left out: almost no word has them, so nobody could ever reach 100%.
    """

    needed = [letter for letter in alphabet if letter not in "をヲ"]
    # Rounded down, so 100% is really all of them
    return sum(letter in mastered for letter in needed) * 100 // len(needed)


def mastered_kanji(right_words: Iterable[tuple[str, int]]) -> int:
    times: Counter[str] = Counter()
    for written, count in right_words:
        for character in set(KANJI_PATTERN.findall(written)):
            times[character] += count
    return sum(count >= RIGHT_TO_MASTER for count in times.values())


def _best_categories(db: Session, user_id: int) -> dict[str, Category]:
    """For each game, the category with the most right answers."""

    right = func.count()
    rows = db.execute(
        select(PracticeGame.game, Category)
        .join(PracticeAnswer, PracticeAnswer.game_id == PracticeGame.id)
        .join(Category, Category.id == PracticeAnswer.category_id)
        .where(PracticeGame.user_id == user_id, PracticeAnswer.is_right)
        .group_by(PracticeGame.game, Category.id)
        .having(right >= RIGHT_FOR_BEST_CATEGORY)
        .order_by(right.desc(), Category.name)
    ).all()
    best: dict[str, Category] = {}
    for game, category in rows:
        best.setdefault(game, category)
    return best


def _words(db: Session, user_id: int, now: datetime) -> tuple[list[PracticeWord], list[PracticeWord]]:
    """The words that were missed most lately, and the ones that were right every time lately."""

    answers = (
        select(
            PracticeAnswer.entry_id,
            PracticeAnswer.id,
            cast(PracticeAnswer.is_right, Integer).label("right"),
            PracticeGame.played_at,
            func.row_number()
            .over(partition_by=PracticeAnswer.entry_id, order_by=PracticeAnswer.id.desc())
            .label("place"),
        )
        .join(PracticeGame)
        .where(PracticeGame.user_id == user_id, PracticeAnswer.entry_id.is_not(None))
        .subquery()
    )
    newest_right = func.sum(case((answers.c.place <= RIGHT_TO_MASTER, answers.c.right), else_=0))
    missed = func.sum(case((answers.c.played_at >= now - MISSED_WITHIN, 1 - answers.c.right), else_=0))
    words = select(Entry).join(answers, answers.c.entry_id == Entry.id).group_by(Entry.id).limit(WORDS)

    see_again = db.scalars(
        words.having(missed > 0, newest_right < RIGHT_TO_MASTER).order_by(
            missed.desc(), func.max(answers.c.id).desc()
        )
    ).all()
    know_well = db.scalars(
        words.having(newest_right == RIGHT_TO_MASTER).order_by(
            func.sum(answers.c.right).desc(), func.max(answers.c.id).desc()
        )
    ).all()
    return (
        [PracticeWord.model_validate(word) for word in see_again],
        [PracticeWord.model_validate(word) for word in know_well],
    )
