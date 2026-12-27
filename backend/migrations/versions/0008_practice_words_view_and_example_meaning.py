"""Add the practice amount, the chosen Words page view, the English of an example, and the
icons of the ready-made categories.

Revision ID: 0008_practice_view_example
Revises: 0007_user_preferences
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0008_practice_view_example"
down_revision: Union[str, Sequence[str], None] = "0007_user_preferences"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


CATEGORY_ICONS = {
    "Daily Life": "sun",
    "Communication": "message-circle",
    "Food & Drinks": "utensils",
    "Animals": "paw-print",
    "Nature & Environment": "leaf",
    "Travel & Transportation": "train-front",
    "Home & Family": "house",
    "School & Work": "graduation-cap",
    "Culture": "drama",
    "Science & Technology": "telescope",
}


def upgrade() -> None:
    # Users who already saved a choice get the defaults for the new ones.
    for name, default in (("words_per_practice", "steady"), ("words_view", "list")):
        op.add_column("user_preferences", sa.Column(name, sa.String(length=20), server_default=default, nullable=False))
        op.alter_column("user_preferences", name, server_default=None)
    op.create_check_constraint(
        "ck_words_per_practice", "user_preferences", "words_per_practice IN ('calm', 'steady', 'intense')"
    )
    op.create_check_constraint("ck_words_view", "user_preferences", "words_view IN ('list', 'grid')")
    op.add_column("entries", sa.Column("example_meaning", sa.Text(), nullable=True))
    set_icon = sa.text("UPDATE categories SET icon = :icon WHERE name = :name AND icon IS NULL")
    for name, icon in CATEGORY_ICONS.items():
        op.execute(set_icon.bindparams(name=name, icon=icon))


def downgrade() -> None:
    op.drop_column("entries", "example_meaning")
    op.drop_column("user_preferences", "words_view")
    op.drop_column("user_preferences", "words_per_practice")
