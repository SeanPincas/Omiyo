"""Split the ready-made categories that had two topics, such as "Food & Drinks".

Words stay in the first one: "Food & Drinks" becomes "Food", and "Drinks" is added beside it.
A category that the user renamed, or made with the same name, is left alone.

Revision ID: 0009_single_topic_categories
Revises: 0008_practice_view_example
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0009_single_topic_categories"
down_revision: Union[str, Sequence[str], None] = "0008_practice_view_example"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# Old name, first new name, second new name with its icon.
SPLITS = (
    ("Food & Drinks", "Food", "Drinks", "cup-soda"),
    ("Nature & Environment", "Nature", "Environment", "earth"),
    ("Travel & Transportation", "Travel", "Transportation", "train-front"),
    ("Home & Family", "Home", "Family", "users"),
    ("School & Work", "School", "Work", "briefcase"),
    ("Science & Technology", "Science", "Technology", "laptop"),
)

ADD_SECOND = sa.text("""
    INSERT INTO categories (user_id, name, slug, icon)
    SELECT user_id, :second, lower(:second), :icon FROM categories AS old
    WHERE old.name = :old
      AND NOT EXISTS (SELECT 1 FROM categories WHERE user_id = old.user_id AND slug = lower(:second))
""")
RENAME_FIRST = sa.text("""
    UPDATE categories AS old SET name = :first, slug = lower(:first)
    WHERE old.name = :old
      AND NOT EXISTS (SELECT 1 FROM categories WHERE user_id = old.user_id AND slug = lower(:first))
""")
# A plane fits travel better, now that the train belongs to transportation.
TRAVEL_ICON = "UPDATE categories SET icon = 'plane' WHERE name = 'Travel' AND icon = 'train-front'"


def upgrade() -> None:
    for old, first, second, icon in SPLITS:
        op.execute(ADD_SECOND.bindparams(old=old, second=second, icon=icon))
        op.execute(RENAME_FIRST.bindparams(old=old, first=first))
    op.execute(TRAVEL_ICON)


def downgrade() -> None:
    """Nothing to undo: users may already have words in the new categories."""
