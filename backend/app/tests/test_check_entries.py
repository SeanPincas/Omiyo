"""Tests for the command that lists words saved before the current rules."""

from sqlalchemy import text

from app.commands.check_entries import find_problems
from app.database import SessionLocal


def test_lists_old_problems_without_changing_them(client, user, add_entry) -> None:
    good = add_entry(user)
    old = add_entry(user, kanji="猫", hiragana="ねこ", meaning="cat")
    with SessionLocal() as db:
        # Write past the API, the way data saved before these rules would look.
        db.execute(text("UPDATE entries SET kanji = 'cat' WHERE id = :id"), {"id": old["id"]})
        db.commit()

        problems = find_problems(db)

    assert len(problems) == 1
    assert f"Word {old['id']} (cat / ねこ = cat)" in problems[0]
    assert "This field needs kanji." in problems[0]
    assert client.get(f"/api/v1/entries/{old['id']}", headers=user).json()["kanji"] == "cat"
    assert client.get(f"/api/v1/entries/{good['id']}", headers=user).json() == good


def test_an_old_word_can_still_be_edited(client, user, add_entry) -> None:
    # Fixing one field must not be blocked by an older problem in another field.
    entry = add_entry(user)
    with SessionLocal() as db:
        db.execute(text("UPDATE entries SET kanji = 'dog' WHERE id = :id"), {"id": entry["id"]})
        db.commit()

    response = client.patch(f"/api/v1/entries/{entry['id']}", headers=user, json={"meaning": "puppy"})

    assert response.status_code == 200
