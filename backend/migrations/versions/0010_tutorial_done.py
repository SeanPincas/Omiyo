"""Remember that a user finished or skipped the tutorial.

Revision ID: 0010_tutorial_done
Revises: 0009_single_topic_categories
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0010_tutorial_done"
down_revision: Union[str, Sequence[str], None] = "0009_single_topic_categories"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "user_preferences", sa.Column("tutorial_done", sa.Boolean(), server_default=sa.false(), nullable=False)
    )
    op.alter_column("user_preferences", "tutorial_done", server_default=None)


def downgrade() -> None:
    op.drop_column("user_preferences", "tutorial_done")
