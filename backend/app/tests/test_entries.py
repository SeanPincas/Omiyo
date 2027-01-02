"""Tests for vocabulary entries: saving, finding, editing, and ownership."""

import pytest

URL = "/api/v1/entries"


def meanings(client, headers, **params) -> list[str]:
    """Return the meanings a list request finds, in order."""

    response = client.get(URL, headers=headers, params=params)
    assert response.status_code == 200, response.text
    return [entry["meaning"] for entry in response.json()["items"]]


@pytest.fixture
def three_words(user, add_entry) -> None:
    add_entry(user, meaning="dog", notes="Seen at the park")
    add_entry(user, kanji="雨", hiragana="あめ", romaji="ame", meaning="rain", category="Nature")
    add_entry(user, kanji=None, hiragana=None, katakana="コーヒー", romaji="koohii", meaning="coffee", category="Drinks")


def test_create_and_read_entry(client, user, add_entry) -> None:
    entry = add_entry(user, notes="A pet", example_sentence="犬が好きです。", example_meaning="I like dogs.")

    response = client.get(f"{URL}/{entry['id']}", headers=user)

    assert response.status_code == 200
    assert response.json() == entry
    assert entry["kanji"] == "犬"
    assert entry["hiragana"] == "いぬ"
    assert entry["katakana"] is None
    assert entry["example_sentence"] == "犬が好きです。"
    assert entry["example_meaning"] == "I like dogs."


def test_kana_and_meaning_are_enough(user, add_entry) -> None:
    entry = add_entry(user, kanji=None, hiragana="やま", romaji=None, meaning="mountain")

    assert entry["entry_type"] == "hiragana"


@pytest.mark.parametrize("fields", [{"meaning": "dog"}, {"kanji": "犬"}, {"kanji": "dog", "meaning": "dog"}])
def test_create_needs_japanese_and_a_meaning(client, user, category_id, fields) -> None:
    response = client.post(URL, headers=user, json={"category_id": category_id(user), **fields})

    assert response.status_code == 422


@pytest.mark.parametrize("meaning", ["", "   ", "\u3000", None])
def test_meaning_cannot_be_blank(client, user, category_id, add_entry, meaning) -> None:
    created = client.post(
        URL, headers=user, json={"category_id": category_id(user), "kanji": "犬", "meaning": meaning}
    )
    edited = client.patch(f"{URL}/{add_entry(user)['id']}", headers=user, json={"meaning": meaning})

    assert created.status_code == 422
    assert edited.status_code == 422


@pytest.mark.parametrize("field", ["category_id", "entry_type"])
def test_edit_rejects_null_for_required_fields(client, user, add_entry, field) -> None:
    url = f"{URL}/{add_entry(user)['id']}"

    assert client.patch(url, headers=user, json={field: None}).status_code == 422
    assert client.patch(url, headers=user, json={"notes": "Fine"}).status_code == 200


@pytest.mark.parametrize(
    ("field", "text"),
    [
        ("kanji", "dog"),
        ("kanji", "いぬ"),
        ("hiragana", "イヌ"),
        ("hiragana", "犬"),
        ("hiragana", "inu"),
        ("katakana", "いぬ"),
        ("katakana", "犬"),
        ("katakana", "ー"),
    ],
)
def test_writing_must_match_its_field(client, user, category_id, add_entry, field, text) -> None:
    entry = {"category_id": category_id(user), "kanji": "猫", "hiragana": "ねこ", "katakana": "ネコ", "meaning": "cat"}

    assert client.post(URL, headers=user, json={**entry, field: text}).status_code == 422
    assert client.patch(f"{URL}/{add_entry(user)['id']}", headers=user, json={field: text}).status_code == 422


@pytest.mark.parametrize(
    ("field", "text"),
    [
        ("kanji", "食べる"),
        ("kanji", "時々"),
        ("kanji", "消しゴム"),
        ("hiragana", "らーめん"),
        ("hiragana", "いち、に"),
        ("katakana", "Tシャツ"),
        ("katakana", "コーヒー"),
        ("katakana", "ビタミン2"),
    ],
)
def test_natural_writing_is_accepted(user, add_entry, field, text) -> None:
    writings = {"kanji": None, "hiragana": None, field: text}

    assert add_entry(user, **writings)[field] == text


def test_half_width_katakana_is_saved_as_normal_katakana(user, add_entry) -> None:
    assert add_entry(user, kanji=None, hiragana=None, katakana="ｲﾇ")["katakana"] == "イヌ"


@pytest.mark.parametrize("term", ["犬", "いぬ", "inu", "DOG", "park"])
def test_search_finds_a_word_by_any_part(client, user, three_words, term) -> None:
    assert meanings(client, user, search=term) == ["dog"]


def test_filter_by_category_and_writing(client, user, three_words, category_id) -> None:
    assert meanings(client, user, category_id=category_id(user, "Nature")) == ["rain"]
    assert meanings(client, user, entry_type="katakana") == ["coffee"]


def test_writing_filter_finds_every_word_with_that_writing(client, user, three_words) -> None:
    # 犬 is also saved as いぬ, so it belongs under both filters.
    assert meanings(client, user, entry_type="kanji", sort="oldest") == ["dog", "rain"]
    assert meanings(client, user, entry_type="hiragana", sort="oldest") == ["dog", "rain"]
    assert meanings(client, user, entry_type="mixed", sort="oldest") == ["dog", "rain"]


@pytest.mark.parametrize("symbol", ["%", "_", "\\"])
def test_symbols_are_searched_as_normal_characters(client, user, three_words, add_entry, symbol) -> None:
    add_entry(user, kanji="割引", hiragana="わりびき", romaji=None, meaning=f"50{symbol} off")

    assert meanings(client, user, search=symbol) == [f"50{symbol} off"]
    duplicates = client.get(f"{URL}/duplicates", headers=user, params={"meaning": symbol})
    assert duplicates.status_code == 200
    assert duplicates.json() == []


def test_sort_orders(client, user, three_words) -> None:
    assert meanings(client, user) == ["coffee", "rain", "dog"]
    assert meanings(client, user, sort="oldest") == ["dog", "rain", "coffee"]
    assert meanings(client, user, sort="alphabetical") == ["coffee", "dog", "rain"]


def test_sort_by_the_columns_of_the_table(client, user, add_entry) -> None:
    for kanji, hiragana, katakana, romaji, meaning in [
        ("駅", "えき", None, "eki", "station"),
        (None, None, "アイス", "aisu", "ice cream"),
        ("雨", "あめ", None, "ame", "rain"),
        (None, "うえ", None, "ue", "above"),
    ]:
        add_entry(user, kanji=kanji, hiragana=hiragana, katakana=katakana, romaji=romaji, meaning=meaning)

    assert meanings(client, user, sort="kana") == ["ice cream", "rain", "above", "station"]
    assert meanings(client, user, sort="sound") == ["ice cream", "rain", "station", "above"]
    # Words without kanji come last
    assert meanings(client, user, sort="kanji") == ["rain", "station", "ice cream", "above"]
    assert meanings(client, user, sort="kanji-backwards") == ["station", "rain", "above", "ice cream"]
    assert meanings(client, user, sort="kana-backwards") == ["station", "above", "rain", "ice cream"]
    assert meanings(client, user, sort="sound-backwards") == ["above", "station", "rain", "ice cream"]
    assert meanings(client, user, sort="alphabetical-backwards") == ["station", "rain", "ice cream", "above"]


def test_pages(client, user, three_words) -> None:
    response = client.get(URL, headers=user, params={"page": 2, "page_size": 2})

    assert response.json()["total"] == 3
    assert [entry["meaning"] for entry in response.json()["items"]] == ["dog"]


def test_edit_changes_only_the_sent_fields(client, user, add_entry, category_id) -> None:
    entry = add_entry(user)
    new_category = category_id(user, "Daily Life")

    response = client.patch(
        f"{URL}/{entry['id']}", headers=user, json={"meaning": "puppy", "category_id": new_category}
    )

    assert response.status_code == 200
    assert response.json()["meaning"] == "puppy"
    assert response.json()["category_id"] == new_category
    assert response.json()["kanji"] == "犬"


def test_edit_cannot_remove_all_japanese(client, user, add_entry) -> None:
    url = f"{URL}/{add_entry(user)['id']}"

    assert client.patch(url, headers=user, json={"kanji": None, "hiragana": None}).status_code == 422
    assert client.get(url, headers=user).json()["kanji"] == "犬"


def test_delete_entry(client, user, add_entry) -> None:
    url = f"{URL}/{add_entry(user)['id']}"

    assert client.delete(url, headers=user).status_code == 204
    assert client.get(url, headers=user).status_code == 404


def test_duplicates_are_reported(client, user, three_words) -> None:
    response = client.get(f"{URL}/duplicates", headers=user, params={"kanji": "犬"})

    assert response.status_code == 200
    assert [entry["meaning"] for entry in response.json()] == ["dog"]
    assert client.get(f"{URL}/duplicates", headers=user, params={"kanji": "猫"}).json() == []
    assert client.get(f"{URL}/duplicates", headers=user).status_code == 422


def test_stats_count_words_by_category(client, user, three_words) -> None:
    stats = client.get(f"{URL}/stats", headers=user).json()

    assert stats["total"] == 3
    assert {row["category_name"]: row["count"] for row in stats["by_category"]} == {
        "Animals": 1,
        "Drinks": 1,
        "Nature": 1,
    }


def test_user_cannot_reach_another_users_entries(client, user, other_user, add_entry) -> None:
    url = f"{URL}/{add_entry(user)['id']}"

    assert client.get(url, headers=other_user).status_code == 404
    assert client.patch(url, headers=other_user, json={"meaning": "taken"}).status_code == 404
    assert client.delete(url, headers=other_user).status_code == 404
    assert client.get(url, headers=user).json()["meaning"] == "dog"

    assert meanings(client, other_user) == []
    assert client.get(f"{URL}/stats", headers=other_user).json()["total"] == 0
    assert client.get(f"{URL}/duplicates", headers=other_user, params={"kanji": "犬"}).json() == []


def test_entry_cannot_use_another_users_category(client, user, other_user, add_entry, category_id) -> None:
    not_mine = category_id(other_user)
    entry = add_entry(user)

    created = client.post(
        URL, headers=user, json={"category_id": not_mine, "kanji": "猫", "meaning": "cat"}
    )
    moved = client.patch(f"{URL}/{entry['id']}", headers=user, json={"category_id": not_mine})

    assert created.status_code == 404
    assert moved.status_code == 404


def test_entries_require_sign_in(client) -> None:
    assert client.get(URL).status_code == 401
    assert client.post(URL, json={}).status_code == 401
