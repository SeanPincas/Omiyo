"""Add how often the small practice on Home brings a new question.

Revision ID: 0012_questions_on_home
Revises: 0011_dictionary_words
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0012_questions_on_home"
down_revision: Union[str, Sequence[str], None] = "0011_dictionary_words"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Users who already saved a choice get the default for the new one.
    op.add_column(
        "user_preferences",
        sa.Column("questions_on_home", sa.String(length=20), server_default="steady", nullable=False),
    )
    op.alter_column("user_preferences", "questions_on_home", server_default=None)
    op.create_check_constraint(
        "ck_questions_on_home", "user_preferences", "questions_on_home IN ('calm', 'steady', 'intense')"
    )


def downgrade() -> None:
    op.drop_column("user_preferences", "questions_on_home")
