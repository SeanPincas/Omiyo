"""Tests for user preferences: the defaults, changing them, and what is refused."""

import pytest

PREFERENCES = "/api/v1/preferences"
DEFAULTS = {
    "words_on_home": "steady",
    "words_of_the_day": "steady",
    "words_per_practice": "steady",
    "practice_form": "hiragana",
    "questions_on_home": "steady",
    "words_view": "list",
    "words_per_page": 10,
    "weekly_goal": 10,
    "tutorial_done": False,
    "time_zone": None,
}


def test_a_new_user_has_the_defaults(client, user) -> None:
    assert client.get(PREFERENCES, headers=user).json() == DEFAULTS


def test_only_the_sent_choice_changes(client, user) -> None:
    first = client.patch(PREFERENCES, headers=user, json={"words_on_home": "calm"})
    second = client.patch(PREFERENCES, headers=user, json={"weekly_goal": 5, "time_zone": "Asia/Manila"})

    expected = {**DEFAULTS, "words_on_home": "calm", "weekly_goal": 5, "time_zone": "Asia/Manila"}
    assert first.json() == {**DEFAULTS, "words_on_home": "calm"}
    assert second.json() == expected
    assert client.get(PREFERENCES, headers=user).json() == expected


def test_amounts_are_not_linked(client, user) -> None:
    changed = client.patch(PREFERENCES, headers=user, json={"words_per_practice": "intense", "words_view": "grid"})

    assert changed.json() == {**DEFAULTS, "words_per_practice": "intense", "words_view": "grid"}


def test_the_practice_on_home_has_its_own_amount(client, user) -> None:
    changed = client.patch(PREFERENCES, headers=user, json={"questions_on_home": "calm"})

    assert changed.json() == {**DEFAULTS, "questions_on_home": "calm"}


@pytest.mark.parametrize("amount", [10, 25, 30, 50])
def test_the_words_per_page_are_remembered(client, user, amount) -> None:
    client.patch(PREFERENCES, headers=user, json={"words_per_page": amount})

    assert client.get(PREFERENCES, headers=user).json() == {**DEFAULTS, "words_per_page": amount}


def test_the_tutorial_is_remembered(client, user) -> None:
    changed = client.patch(PREFERENCES, headers=user, json={"tutorial_done": True})

    assert changed.json() == {**DEFAULTS, "tutorial_done": True}


def test_each_person_has_their_own_choices(client, user, other_user) -> None:
    client.patch(PREFERENCES, headers=user, json={"words_of_the_day": "intense"})

    assert client.get(PREFERENCES, headers=other_user).json() == DEFAULTS


@pytest.mark.parametrize(
    "change",
    [
        {"words_on_home": "normal"},
        {"words_of_the_day": 3},
        {"words_per_practice": "normal"},
        {"practice_form": "romaji"},
        {"questions_on_home": "often"},
        {"words_view": "table"},
        {"words_per_page": 40},
        {"weekly_goal": 0},
        {"weekly_goal": 101},
        {"time_zone": "Mars/Base"},
        {"words_on_home": None},
        {"time_zone": None},
    ],
)
def test_wrong_choices_are_refused(client, user, change) -> None:
    assert client.patch(PREFERENCES, headers=user, json=change).status_code == 422
    assert client.get(PREFERENCES, headers=user).json() == DEFAULTS


def test_visitors_have_no_preferences(client) -> None:
    assert client.get(PREFERENCES).status_code == 401
    assert client.patch(PREFERENCES, json={"weekly_goal": 5}).status_code == 401
