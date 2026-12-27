"""Tests for a full memory game through the API."""

import pytest
from sqlalchemy import inspect

from app.database import engine

URL = "/api/v1/games/sessions"


@pytest.fixture
def two_words(user, add_entry) -> dict[int, str]:
    """Save two words and return their meanings by entry id."""

    dog = add_entry(user)
    rain = add_entry(user, kanji="雨", hiragana="あめ", romaji="ame", meaning="rain")
    return {dog["id"]: "dog", rain["id"]: "rain"}


def start(client, headers, **options) -> dict:
    response = client.post(URL, headers=headers, json=options)
    assert response.status_code == 201, response.text
    return response.json()


def answer(client, headers, session_id: str, position: int, text: str):
    return client.post(
        f"{URL}/{session_id}/answers", headers=headers, json={"position": position, "answer": text}
    )


def test_full_game(client, user, two_words, redis) -> None:
    game = start(client, user)
    url = f"{URL}/{game['session_id']}"
    assert len(game["cards"]) == 2
    # The cards must not give the answers away.
    assert all(set(card) == {"position", "entry_id", "prompt", "answer_type"} for card in game["cards"])

    # Answer the first card correctly and the second one wrongly.
    first, second = game["cards"]
    right = answer(client, user, game["session_id"], first["position"], two_words[first["entry_id"]].upper())
    assert client.post(f"{url}/complete", headers=user).status_code == 422
    wrong = answer(client, user, game["session_id"], second["position"], "something else")

    # During the game, only progress comes back. It never says right or wrong.
    assert right.json() == {"position": first["position"], "answered_count": 1, "remaining_count": 1}
    assert wrong.json() == {"position": second["position"], "answered_count": 2, "remaining_count": 0}

    summary = client.post(f"{url}/complete", headers=user)
    assert summary.status_code == 200
    assert summary.json()["rating"] == "D"
    assert [item["entry_id"] for item in summary.json()["review_items"]] == [second["entry_id"]]

    # The finished game is gone, so the rating cannot be read or repeated.
    assert redis.keys("omiyo:game:*") == []
    assert client.post(f"{url}/complete", headers=user).status_code == 422

    history = client.get("/api/v1/reviews/history", headers=user).json()
    assert history["total"] == 2
    assert {item["entry_id"] for item in history["items"]} == set(two_words)
    assert {item["source"] for item in history["items"]} == {"memory_game"}


def test_no_score_is_stored() -> None:
    # Adding a score column later would break the promise made to users.
    columns = {column["name"] for column in inspect(engine).get_columns("review_events")}

    assert columns == {"id", "user_id", "entry_id", "source", "reviewed_at"}


def test_question_cannot_be_answered_twice(client, user, two_words) -> None:
    session_id = start(client, user)["session_id"]

    assert answer(client, user, session_id, 0, "dog").status_code == 200
    assert answer(client, user, session_id, 0, "rain").status_code == 422


def test_game_uses_the_chosen_category(client, user, two_words, add_entry, category_id) -> None:
    coffee = add_entry(user, kanji=None, hiragana=None, katakana="コーヒー", meaning="coffee", category="Food & Drinks")

    game = start(client, user, category_id=category_id(user, "Food & Drinks"))

    assert [card["entry_id"] for card in game["cards"]] == [coffee["id"]]


@pytest.mark.parametrize(
    ("mode", "prompt", "expected"),
    [("meaning", "犬", "dog"), ("reading", "犬", "いぬ"), ("romaji", "いぬ", "inu"), ("category", "犬", "Animals")],
)
def test_each_game_mode(client, user, add_entry, mode, prompt, expected) -> None:
    add_entry(user)
    game = start(client, user, game_mode=mode)
    assert game["cards"][0]["prompt"] == prompt

    answer(client, user, game["session_id"], 0, expected)
    summary = client.post(f"{URL}/{game['session_id']}/complete", headers=user).json()

    assert summary["rating"] == "S"
    assert summary["review_items"] == []


def test_one_of_several_meanings_is_enough(client, user, add_entry) -> None:
    add_entry(user, meaning="a dog, hound")
    game = start(client, user)

    answer(client, user, game["session_id"], 0, "hound")
    summary = client.post(f"{URL}/{game['session_id']}/complete", headers=user).json()

    assert summary["rating"] == "S"


def test_game_needs_words(client, user) -> None:
    assert client.post(URL, headers=user, json={}).status_code == 422


def test_user_cannot_join_another_users_game(client, user, other_user, two_words) -> None:
    session_id = start(client, user)["session_id"]

    assert answer(client, other_user, session_id, 0, "dog").status_code == 422
    assert client.post(f"{URL}/{session_id}/complete", headers=other_user).status_code == 422
    # The owner can still play.
    assert answer(client, user, session_id, 0, "dog").status_code == 200


def test_games_require_sign_in(client) -> None:
    assert client.post(URL, json={}).status_code == 401
