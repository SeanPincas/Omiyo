"""Works out a user's progress from their words and their practice."""

import unicodedata
from collections import Counter
from collections.abc import Iterable
from datetime import date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.orm import Session

from ..models.entry import Entry
from ..models.review_event import ReviewEvent
from ..schemas.progress import CollectedKanji, DayCount, ProgressResponse
from .japanese_text_service import KANJI_PATTERN
from .preferences_service import get_preferences

ACTIVITY_WEEKS = 13
MONTHS = 6
PRACTICE_DAYS = 3
ONE_DAY = timedelta(days=1)

HIRAGANA = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん"
KATAKANA = "".join(chr(ord(letter) + 0x60) for letter in HIRAGANA)
_SMALL = str.maketrans("ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ", "あいうえおつやゆよわアイウエオツヤユヨワ")


def get_progress(db: Session, user_id: int, now: datetime | None = None) -> ProgressResponse:
    preferences = get_preferences(db, user_id)
    zone = ZoneInfo(preferences.time_zone or "UTC")
    today = (now or datetime.now(timezone.utc)).astimezone(zone).date()

    words = db.execute(
        select(Entry.kanji, Entry.hiragana, Entry.katakana, Entry.created_at)
        .where(Entry.user_id == user_id)
        .order_by(Entry.created_at.desc(), Entry.id.desc())
    ).all()
    practice = db.execute(
        select(ReviewEvent.entry_id, ReviewEvent.reviewed_at).where(ReviewEvent.user_id == user_id)
    ).all()
    added = [word.created_at.astimezone(zone).date() for word in words]
    practiced = {(event.reviewed_at.astimezone(zone).date(), event.entry_id) for event in practice}

    activity = Counter(added) + Counter(day for day, _ in practiced)
    current, longest = streaks(activity, today)
    monday = today - today.weekday() * ONE_DAY
    # Whole weeks, and the last one is this week.
    first_day = monday - timedelta(weeks=ACTIVITY_WEEKS - 1)

    return ProgressResponse(
        today=today,
        total_words=len(words),
        words_this_week=sum(day >= monday for day in added),
        weekly_goal=preferences.weekly_goal,
        practiced_words=len({entry_id for _, entry_id in practiced}),
        current_streak=current,
        longest_streak=longest,
        activity=[DayCount(day=day, count=activity[day]) for day in sorted(activity) if day >= first_day],
        practice_days=[
            DayCount(day=day, count=count)
            for day, count in sorted(Counter(day for day, _ in practiced).items(), reverse=True)[:PRACTICE_DAYS]
        ],
        words_by_month=words_by_month(added, today),
        hiragana=known_letters((word.hiragana for word in words), HIRAGANA),
        katakana=known_letters((word.katakana for word in words), KATAKANA),
        kanji=collected_kanji((word.kanji, word.hiragana or word.katakana) for word in words),
    )


def streaks(active: Iterable[date], today: date) -> tuple[int, int]:
    """Return the streak that is still going, and the longest one.

    A streak is only over when a whole day was missed, so today does not have to count yet.
    """

    days = set(active)
    longest = 0
    current = 0
    for day in days:
        if day - ONE_DAY in days:
            continue
        end = day
        while end + ONE_DAY in days:
            end += ONE_DAY
        length = (end - day).days + 1
        longest = max(longest, length)
        if end >= today - ONE_DAY:
            current = length
    return current, longest


def words_by_month(added: list[date], today: date) -> list[DayCount]:
    totals = []
    month = today.replace(day=1)
    for _ in range(MONTHS):
        after = (month + timedelta(days=31)).replace(day=1)
        totals.append(DayCount(day=month, count=sum(day < after for day in added)))
        month = (month - ONE_DAY).replace(day=1)
    return totals[::-1]


def known_letters(words: Iterable[str | None], alphabet: str) -> list[str]:
    """Return the letters of the alphabet that were used. が counts as か, and っ as つ."""

    text = unicodedata.normalize("NFD", "".join(word or "" for word in words)).translate(_SMALL)
    used = set(text)
    return [letter for letter in alphabet if letter in used]


def collected_kanji(words: Iterable[tuple[str | None, str | None]]) -> list[CollectedKanji]:
    found: dict[str, CollectedKanji] = {}
    for word, reading in words:
        for character in KANJI_PATTERN.findall(word or ""):
            exact = reading_in(word, character, reading)
            # Any word can add a kanji, but one that tells how it sounds is better.
            if character not in found or (exact and not found[character].reading):
                found[character] = CollectedKanji(
                    character=character, reading=exact, word=word, word_reading=reading
                )
    return list(found.values())


def reading_in(word: str, character: str, reading: str | None) -> str | None:
    """Return the sound of the only kanji in a word: 食 in 食べる (たべる) is た."""

    if not reading or len(KANJI_PATTERN.findall(word)) != 1:
        return None
    before, after = word.split(character)
    if not (reading.startswith(before) and reading.endswith(after)):
        return None
    return reading[len(before) : len(reading) - len(after)] or None
