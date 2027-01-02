"""Tests for finished games, quiet practice and the numbers on the Practice page."""

from datetime import datetime, timedelta, timezone
from uuid import uuid4

import pytest

from app.database import SessionLocal
from app.models.user import User
from app.services.practice_rules import TURNS, is_finished, rank_of
from app.services.practice_stats_service import get_practice_stats, mastered_percent
from app.services.progress_service import HIRAGANA

GAMES = "/api/v1/practice/games"
STATS = "/api/v1/practice/stats"


def turns(text: str) -> list[bool]:
    """ "ooxo" is right, right, wrong, right."""

    return [letter == "o" for letter in text]


@pytest.mark.parametrize(
    ("intensity", "played", "rank"),
    [
        ("calm", "ooooo", "S"),
        ("steady", "ooooxoo", "A"),
        ("intense", "xoxooooooo", "B"),
        # The examples in GAMES_DESIGN.md
        ("intense", "oooooooxxx", "C"),
        ("intense", "oooooxxx", "C"),
        ("intense", "ooooxxx", "D"),
        ("intense", "oooxxx", "D"),
        ("intense", "ooxxx", "E"),
        ("steady", "oooxxx", "C"),
        ("steady", "ooxxx", "D"),
        ("steady", "oxxx", "E"),
        ("calm", "ooxxx", "C"),
        ("calm", "oxxx", "D"),
        ("calm", "xxx", "E"),
    ],
)
def test_ranks(intensity, played, rank) -> None:
    assert is_finished(turns(played), TURNS[intensity])
    assert rank_of(turns(played), TURNS[intensity]) == rank


@pytest.mark.parametrize("played", ["oooo", "oooooo", "xxxo", "xxxx", "oxxo"])
def test_not_a_finished_calm_game(played) -> None:
    assert not is_finished(turns(played), TURNS["calm"])


@pytest.fixture
def play(client):
    """Return a function that saves a calm game and returns what was saved."""

    def _play(headers, played="ooooo", words=(), **fields) -> dict:
        answers = [
            {
                "entry_id": words[index % len(words)]["id"] if words else None,
                "written": words[index % len(words)]["hiragana"] if words else "いぬ",
                "is_right": is_right,
            }
            for index, is_right in enumerate(turns(played))
        ]
        payload = {
            "key": str(uuid4()),
            "game": "karuta",
            "form": "hiragana",
            "intensity": "calm",
            "answers": answers,
            **fields,
        }
        response = client.post(GAMES, headers=headers, json=payload)
        assert response.status_code == 201, response.text
        return response.json()

    return _play


@pytest.fixture
def stats(client):
    return lambda headers: client.get(STATS, headers=headers).json()


def meanings(words: list[dict]) -> list[str]:
    return [word["meaning"] for word in words]


def test_nothing_was_played_yet(user, stats) -> None:
    assert stats(user) == {
        "last_games": [],
        "best": [
            {"game": game, "rank": None, "category": None, "category_icon": None}
            for game in ("karuta", "shiritori", "pairs", "odd")
        ],
        "see_again": [],
        "know_well": [],
        "hiragana_percent": 0,
        "katakana_percent": 0,
        "letters_mastered": [],
        "letters_started": [],
        "kanji": 0,
        "perfect_wins": 0,
        "games_played": 0,
        "wins_in_a_row": 0,
        "right_percent": None,
        "not_practiced": 0,
        "kanji_drawn": 0,
        "words_in_order": 0,
        "last_omikuji": None,
    }


def test_games_are_counted_for_their_own_user(user, other_user, play, stats) -> None:
    assert play(user, "xoooo") == {"rank": "A", "turns": 5, "right_turns": 4, "lives_lost": 1}
    play(user, "xxx", game="odd")
    play(user, "ooooo")
    play(user, "oxoxo", game="odd")
    play(other_user, "xxx")

    found = stats(user)

    assert [game["rank"] for game in found["last_games"]] == ["A", "E", "S", "B"]
    assert {best["game"]: best["rank"] for best in found["best"]} == {
        "karuta": "S",
        "shiritori": None,
        "pairs": None,
        "odd": "B",
    }
    assert (found["games_played"], found["perfect_wins"], found["wins_in_a_row"]) == (4, 1, 2)
    assert stats(other_user)["games_played"] == 1


def test_only_the_last_ten_games_are_listed(user, play, stats) -> None:
    play(user, "xxx")
    for _ in range(10):
        play(user)

    assert [game["rank"] for game in stats(user)["last_games"]] == ["S"] * 10
    assert stats(user)["games_played"] == 11


def test_a_game_that_is_sent_twice_is_saved_once(user, play, stats, add_entry) -> None:
    key = str(uuid4())
    first = play(user, "xxx", [add_entry(user)], key=key)

    assert play(user, "ooooo", key=key) == first
    assert stats(user)["games_played"] == 1


def test_an_unfinished_game_is_refused(client, user) -> None:
    game = {"key": str(uuid4()), "game": "karuta", "form": "kanji", "intensity": "steady"}
    answers = [{"written": "犬", "is_right": True}] * 5

    assert client.post(GAMES, headers=user, json={**game, "answers": answers}).status_code == 422
    assert client.get(STATS).status_code == 401


def test_words_to_see_again_and_words_known_well(user, play, stats, add_entry) -> None:
    dog = add_entry(user)
    cat = add_entry(user, kanji="猫", hiragana="ねこ", romaji="neko", meaning="cat")
    bird = add_entry(user, kanji="鳥", hiragana="とり", romaji="tori", meaning="bird")
    play(user, "xxx", [cat])
    play(user, "xoooo", [bird, dog])

    found = stats(user)
    assert meanings(found["see_again"]) == ["cat", "bird"]
    assert found["know_well"] == []

    # Three times right in a row, and a word is known. It is not in both lists.
    play(user, "ooooo", [cat])
    found = stats(user)
    assert meanings(found["see_again"]) == ["bird"]
    assert meanings(found["know_well"]) == ["cat"]
    assert found["know_well"][0]["id"] == cat["id"]


def test_old_mistakes_are_forgotten(client, user, play, add_entry) -> None:
    play(user, "xxx", [add_entry(user)])

    with SessionLocal() as db:
        user_id = db.query(User.id).scalar()
        later = datetime.now(timezone.utc) + timedelta(days=31)
        assert get_practice_stats(db, user_id, later).see_again == []


def test_the_best_category_of_a_game(user, play, stats, add_entry, category_id) -> None:
    play(user, "ooooo", [add_entry(user)])
    play(user, "xoooo", [add_entry(user, category="Food", hiragana="もち", kanji="餅", meaning="rice cake")])
    # A word from outside the journal counts for the category that was played
    play(user, "ooooo", game="pairs", category_id=category_id(user, "Food"))

    best = {row["game"]: row["category"] for row in stats(user)["best"]}
    assert best == {"karuta": "Animals", "shiritori": None, "pairs": "Food", "odd": None}


def test_words_of_someone_else_are_not_used(user, other_user, play, stats, add_entry, category_id) -> None:
    play(user, "xxx", [add_entry(other_user)], category_id=category_id(other_user, "Food"))

    assert stats(user)["see_again"] == []
    assert stats(other_user)["see_again"] == []


def test_mastery_needs_three_right_answers(user, play, stats) -> None:
    # い and ぬ, five times right. Two of 45 letters.
    play(user, "ooooo")
    assert stats(user)["hiragana_percent"] == 4
    assert stats(user)["katakana_percent"] == 0

    def words(written: str, *right: bool) -> list[dict]:
        return [{"written": written, "is_right": is_right} for is_right in right]

    play(user, form="kanji", answers=[*words("東京", True, True), *words("京都", True, False), *words("火", True)])
    assert stats(user)["kanji"] == 1
    # が counts as か, and ッ as ツ
    play(user, form="katakana", answers=words("ガッツ", *[True] * 5))
    assert stats(user)["katakana_percent"] == 4


def test_letters_are_started_before_they_are_mastered(user, play, stats) -> None:
    def words(written: str, *right: bool) -> list[dict]:
        return [{"written": written, "is_right": is_right} for is_right in right]

    play(user, answers=[*words("ねこ", True, True, True), *words("いぬ", True, True)])
    play(user, answers=[*words("かさ", False), *words("アイ", True, True), *words("いえ", True, True)])

    found = stats(user)
    assert found["letters_mastered"] == ["い", "こ", "ね"]
    assert found["letters_started"] == ["え", "ぬ", "ア", "イ"]


def test_right_answers_and_words_that_wait(user, other_user, play, stats, add_entry) -> None:
    dog = add_entry(user)
    add_entry(user, hiragana="ねこ", kanji="猫", meaning="cat")
    assert stats(user)["not_practiced"] == 2
    play(user, "xoxoo", [dog])
    play(user, "ooooo")
    play(other_user, "xxx")

    found = stats(user)
    assert (found["right_percent"], found["not_practiced"]) == (80, 1)


def test_all_letters_without_wo_are_100_percent() -> None:
    assert mastered_percent(list(HIRAGANA.replace("を", "")), HIRAGANA) == 100
    assert mastered_percent([], HIRAGANA) == 0


def test_what_was_learned_stays_when_the_word_is_deleted(client, user, play, stats, add_entry) -> None:
    dog = add_entry(user)
    play(user, "ooooo", [dog])
    before = stats(user)

    assert client.delete(f"/api/v1/entries/{dog['id']}", headers=user).status_code == 204
    after = stats(user)
    assert after["know_well"] == []
    assert after["hiragana_percent"] == before["hiragana_percent"] == 4
    assert (after["best"][0]["rank"], after["best"][0]["category"]) == ("S", "Animals")


def test_a_game_counts_as_practice_on_home(client, user, play, add_entry) -> None:
    play(user, "xoooo", [add_entry(user)])

    assert client.get("/api/v1/progress", headers=user).json()["practiced_words"] == 1


def test_quiet_practice(client, user, other_user, stats) -> None:
    for practice in (
        {"kind": "drawing"},
        {"kind": "drawing"},
        {"kind": "scramble"},
        {"kind": "omikuji", "result": "大吉"},
        {"kind": "omikuji", "result": "吉"},
    ):
        assert client.post("/api/v1/practice/quiet", headers=user, json=practice).status_code == 204

    found = stats(user)
    assert (found["kanji_drawn"], found["words_in_order"], found["last_omikuji"]) == (2, 1, "吉")
    assert found["games_played"] == 0
    assert stats(other_user)["last_omikuji"] is None
    assert client.post("/api/v1/practice/quiet", headers=user, json={"kind": "karuta"}).status_code == 422
