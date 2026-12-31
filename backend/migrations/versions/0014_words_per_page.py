"""Add how many words the Words page shows at once.

Revision ID: 0014_words_per_page
Revises: 0013_to_learn_words
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0014_words_per_page"
down_revision: Union[str, Sequence[str], None] = "0013_to_learn_words"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Users who already saved a choice get the default for the new one.
    op.add_column(
        "user_preferences",
        sa.Column("words_per_page", sa.Integer(), server_default="10", nullable=False),
    )
    op.alter_column("user_preferences", "words_per_page", server_default=None)
    op.create_check_constraint("ck_words_per_page", "user_preferences", "words_per_page IN (10, 25, 30, 50)")


def downgrade() -> None:
    op.drop_column("user_preferences", "words_per_page")
