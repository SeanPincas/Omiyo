"""Tests for review activity: recording, history, totals, and ownership."""

URL = "/api/v1/reviews"


def review(client, headers, entry_id: int):
    return client.post(f"{URL}/events", headers=headers, json={"entry_id": entry_id})


def test_reviews_appear_in_history_and_totals(client, user, add_entry, category_id) -> None:
    dog = add_entry(user)
    rain = add_entry(user, kanji="雨", hiragana="あめ", meaning="rain", category="Nature & Environment")
    for entry in (dog, dog, rain):
        assert review(client, user, entry["id"]).status_code == 201

    history = client.get(f"{URL}/history", headers=user).json()
    assert [item["meaning"] for item in history["items"]] == ["rain", "dog", "dog"]

    animals = client.get(f"{URL}/history", headers=user, params={"category_id": category_id(user)}).json()
    assert animals["total"] == 2

    stats = client.get(f"{URL}/stats", headers=user).json()
    assert stats["total_events"] == 3
    assert stats["unique_entries"] == 2
    assert {row["category_name"]: row["event_count"] for row in stats["categories"]} == {
        "Animals": 2,
        "Nature & Environment": 1,
    }


def test_user_cannot_review_or_see_another_users_words(client, user, other_user, add_entry) -> None:
    entry = add_entry(user)
    review(client, user, entry["id"])

    assert review(client, other_user, entry["id"]).status_code == 404
    assert client.get(f"{URL}/history", headers=other_user).json()["total"] == 0
    assert client.get(f"{URL}/stats", headers=other_user).json()["total_events"] == 0


def test_reviews_require_sign_in(client) -> None:
    assert client.get(f"{URL}/history").status_code == 401
    assert client.get(f"{URL}/stats").status_code == 401
    assert client.post(f"{URL}/events", json={"entry_id": 1}).status_code == 401
