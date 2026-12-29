"""List saved words and categories that do not follow the current rules.

It only reads. Nothing is changed or deleted. Run it with:

    docker compose exec backend python -m app.commands.check_entries
"""

from pydantic import BaseModel, ValidationError
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..database import SessionLocal
from ..models.category import Category
from ..models.entry import Entry
from ..schemas.category import CategoryCreate
from ..schemas.entry import EntryCreate


def _broken_rules(schema: type[BaseModel], row: Entry | Category) -> list[str]:
    try:
        schema.model_validate({name: getattr(row, name) for name in schema.model_fields})
    except ValidationError as exc:
        return [f"{'.'.join(map(str, error['loc'])) or 'word'}: {error['msg']}" for error in exc.errors()]
    return []


def find_problems(db: Session) -> list[str]:
    """Return one line for every saved word or category that breaks a rule."""

    problems: list[str] = []
    for entry in db.scalars(select(Entry).order_by(Entry.id)):
        writing = " / ".join(filter(None, (entry.kanji, entry.hiragana, entry.katakana)))
        for rule in _broken_rules(EntryCreate, entry):
            problems.append(f"Word {entry.id} ({writing} = {entry.meaning}) -> {rule}")
    for category in db.scalars(select(Category).order_by(Category.id)):
        for rule in _broken_rules(CategoryCreate, category):
            problems.append(f"Category {category.id} ({category.name!r}) -> {rule}")
    return problems


def main() -> None:
    with SessionLocal() as db:
        problems = find_problems(db)
    print("\n".join(problems) or "Every saved word and category follows the rules.")


if __name__ == "__main__":
    main()
