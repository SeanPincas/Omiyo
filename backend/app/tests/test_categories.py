"""Tests for category create, list, edit, delete, and ownership."""

import pytest

URL = "/api/v1/categories"


def test_create_and_read_category(client, user) -> None:
    created = client.post(URL, headers=user, json={"name": "  Song   Lyrics ", "color": "#b83232"})

    assert created.status_code == 201
    assert created.json()["name"] == "Song Lyrics"
    assert created.json()["slug"] == "song-lyrics"

    read = client.get(f"{URL}/{created.json()['id']}", headers=user)
    assert read.status_code == 200
    assert read.json() == created.json()
    assert "Song Lyrics" in {category["name"] for category in client.get(URL, headers=user).json()}


def test_same_name_gets_its_own_slug(client, user) -> None:
    # "Animals" already exists as a starting category.
    response = client.post(URL, headers=user, json={"name": "Animals"})

    assert response.status_code == 201
    assert response.json()["slug"] == "animals-2"


def test_edit_changes_only_the_sent_fields(client, user) -> None:
    category = client.post(URL, headers=user, json={"name": "Songs", "description": "From albums"}).json()

    response = client.patch(f"{URL}/{category['id']}", headers=user, json={"name": "Music"})

    assert response.status_code == 200
    assert response.json()["name"] == "Music"
    assert response.json()["slug"] == "music"
    assert response.json()["description"] == "From albums"


@pytest.mark.parametrize("name", ["", "   ", None])
def test_name_cannot_be_blank(client, user, category_id, name) -> None:
    assert client.post(URL, headers=user, json={"name": name}).status_code == 422
    assert client.patch(f"{URL}/{category_id(user)}", headers=user, json={"name": name}).status_code == 422


def test_delete_empty_category(client, user, category_id) -> None:
    url = f"{URL}/{category_id(user)}"

    assert client.delete(url, headers=user).status_code == 204
    assert client.get(url, headers=user).status_code == 404


def test_category_with_entries_cannot_be_deleted(client, user, category_id, add_entry) -> None:
    add_entry(user, category="Animals")
    url = f"{URL}/{category_id(user, 'Animals')}"

    assert client.delete(url, headers=user).status_code == 409
    assert client.get(url, headers=user).status_code == 200


def test_user_cannot_reach_another_users_category(client, user, other_user, category_id) -> None:
    url = f"{URL}/{category_id(user)}"

    assert client.get(url, headers=other_user).status_code == 404
    assert client.patch(url, headers=other_user, json={"name": "Taken"}).status_code == 404
    assert client.delete(url, headers=other_user).status_code == 404
    assert client.get(url, headers=user).json()["name"] == "Animals"


def test_categories_require_sign_in(client) -> None:
    assert client.get(URL).status_code == 401
    assert client.post(URL, json={"name": "Songs"}).status_code == 401
