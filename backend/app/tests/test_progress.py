"""Tests for the numbers on the Home page: days, streaks, letters and kanji."""

from datetime import date, datetime, timedelta, timezone

import pytest
from sqlalchemy import text

from app.database import SessionLocal
from app.services.progress_service import get_progress, known_letters, reading_in, streaks

PROGRESS = "/api/v1/progress"
SUNDAY = date(2026, 12, 27)


def days_ago(*numbers: int) -> list[date]:
    return [SUNDAY - timedelta(days=number) for number in numbers]


def test_a_new_user_starts_at_zero(client, user) -> None:
    progress = client.get(PROGRESS, headers=user).json()

    assert (progress["total_words"], progress["current_streak"], progress["longest_streak"]) == (0, 0, 0)
    assert progress["weekly_goal"] == 10
    assert progress["activity"] == progress["kanji"] == progress["hiragana"] == []
    assert [month["count"] for month in progress["words_by_month"]] == [0] * 6


def test_words_and_practice_are_counted(client, user, other_user, add_entry) -> None:
    dog = add_entry(user)
    add_entry(user, kanji="食べる", hiragana="たべる", romaji="taberu", meaning="to eat")
    add_entry(user, kanji=None, hiragana=None, katakana="コーヒー", romaji="koohii", meaning="coffee")
    add_entry(other_user)
    for _ in range(2):
        client.post("/api/v1/reviews/events", headers=user, json={"entry_id": dog["id"]})

    progress = client.get(PROGRESS, headers=user).json()

    assert (progress["total_words"], progress["words_this_week"], progress["practiced_words"]) == (3, 3, 1)
    assert (progress["current_streak"], progress["longest_streak"]) == (1, 1)
    # Three words added, and one word practiced. Practicing it twice on a day counts once.
    assert progress["activity"] == [{"day": progress["today"], "count": 4}]
    assert progress["practice_days"] == [{"day": progress["today"], "count": 1}]
    assert progress["hiragana"] == list("いたぬへる")
    assert progress["katakana"] == list("コヒ")
    assert [(kanji["character"], kanji["reading"]) for kanji in progress["kanji"]] == [("食", "た"), ("犬", "いぬ")]


def test_days_follow_the_users_time_zone(client, user, add_entry) -> None:
    client.patch("/api/v1/preferences", headers=user, json={"time_zone": "Asia/Manila"})
    add_entry(user)
    # 23:30 on Saturday in London is already Sunday morning in Manila.
    late = datetime(2026, 12, 26, 23, 30, tzinfo=timezone.utc)
    with SessionLocal() as db:
        db.execute(text("UPDATE entries SET created_at = :late"), {"late": late})
        db.commit()
        user_id = db.scalar(text("SELECT id FROM users"))
        progress = get_progress(db, user_id, now=late)

    assert progress.today == SUNDAY
    assert [day.day for day in progress.activity] == [SUNDAY]


@pytest.mark.parametrize(
    ("active", "expected"),
    [
        ([], (0, 0)),
        (days_ago(0, 1, 2), (3, 3)),
        # Today is not over yet, so nothing is lost.
        (days_ago(1, 2), (2, 2)),
        (days_ago(2, 3, 4), (0, 3)),
        (days_ago(0, 5, 6, 7, 8), (1, 4)),
    ],
)
def test_streaks(active, expected) -> None:
    assert streaks(active, SUNDAY) == expected


def test_letters_with_marks_count_as_their_plain_letter() -> None:
    assert known_letters(["がっこう", None], "うかこつん") == list("うかこつ")


@pytest.mark.parametrize(
    ("word", "character", "reading", "expected"),
    [
        ("花", "花", "はな", "はな"),
        ("食べる", "食", "たべる", "た"),
        ("お茶", "茶", "おちゃ", "ちゃ"),
        ("学校", "学", "がっこう", None),
        ("食べる", "食", "のむ", None),
        ("花", "花", None, None),
    ],
)
def test_sound_of_the_only_kanji(word, character, reading, expected) -> None:
    assert reading_in(word, character, reading) == expected


def test_progress_requires_sign_in(client) -> None:
    assert client.get(PROGRESS).status_code == 401
