"""Tests for the To learn list: words for later."""

import pytest

URL = "/api/v1/to-learn"
BIRD = {"kanji": "鳥", "hiragana": "とり", "meaning": "bird"}
COFFEE = {"katakana": "コーヒー", "meaning": "coffee"}


@pytest.fixture
def add(client):
    """Return a function that puts words on the list and returns the new ones."""

    def _add(headers: dict[str, str], *words: dict) -> list[dict]:
        response = client.post(URL, headers=headers, json={"words": words})
        assert response.status_code == 201, response.text
        return response.json()

    return _add


def meanings(client, headers, **params) -> list[str]:
    return [word["meaning"] for word in client.get(URL, headers=headers, params=params).json()["items"]]


def test_words_are_listed_with_the_newest_first(client, user, add, category_id) -> None:
    animals = category_id(user)
    [bird] = add(user, {**BIRD, "category_id": animals})
    add(user, COFFEE)

    body = client.get(URL, headers=user).json()

    assert body["total"] == 2
    assert [word["meaning"] for word in body["items"]] == ["coffee", "bird"]
    assert body["items"][1] == bird
    assert bird["category_id"] == animals
    assert meanings(client, user, page=2, page_size=1) == ["bird"]


def test_a_word_is_in_the_list_only_once(client, user, add) -> None:
    add(user, BIRD, COFFEE)

    assert add(user, COFFEE, {**BIRD, "meaning": "a bird"}, COFFEE) == []
    assert client.get(URL, headers=user).json()["total"] == 2


def test_a_word_of_the_journal_is_left_out(user, add, add_entry) -> None:
    add_entry(user)

    added = add(user, {"kanji": "犬", "hiragana": "いぬ", "meaning": "dog"}, BIRD)

    assert [word["meaning"] for word in added] == ["bird"]


def test_a_saved_word_leaves_the_list(client, user, other_user, add, add_entry) -> None:
    for person in (user, other_user):
        add(person, BIRD, COFFEE)

    add_entry(user, **BIRD, romaji="tori")

    assert meanings(client, user) == ["coffee"]
    assert client.get(URL, headers=other_user).json()["total"] == 2


def test_it_is_not_counted_before_it_is_saved(client, user, add) -> None:
    add(user, BIRD)

    assert client.get("/api/v1/entries/stats", headers=user).json()["total"] == 0


def test_remove_a_word(client, user, other_user, add) -> None:
    [bird] = add(user, BIRD)

    assert client.delete(f"{URL}/{bird['id']}", headers=other_user).status_code == 404
    assert client.delete(f"{URL}/{bird['id']}", headers=user).status_code == 204
    assert client.delete(f"{URL}/{bird['id']}", headers=user).status_code == 404
    assert meanings(client, user) == []


def test_a_deleted_category_keeps_the_word(client, user, add, category_id) -> None:
    animals = category_id(user)
    add(user, {**BIRD, "category_id": animals})

    assert client.delete(f"/api/v1/categories/{animals}", headers=user).status_code == 204
    assert client.get(URL, headers=user).json()["items"][0]["category_id"] is None


def test_the_category_must_be_your_own(client, user, other_user, category_id) -> None:
    words = [{**BIRD, "category_id": category_id(other_user)}]

    assert client.post(URL, headers=user, json={"words": words}).status_code == 404


@pytest.mark.parametrize(
    "words",
    [[], [BIRD] * 51, [{"kanji": "鳥", "meaning": "bird"}], [{"hiragana": "とり"}], [{"hiragana": "bird", "meaning": "bird"}]],
)
def test_words_are_checked(client, user, words) -> None:
    assert client.post(URL, headers=user, json={"words": words}).status_code == 422


def test_only_for_a_signed_in_person(client) -> None:
    assert client.get(URL).status_code == 401
