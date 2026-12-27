"""Create user preferences.

Revision ID: 0007_user_preferences
Revises: 0006_clerk_sign_in
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0007_user_preferences"
down_revision: Union[str, Sequence[str], None] = "0006_clerk_sign_in"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "user_preferences",
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("words_on_home", sa.String(length=20), nullable=False),
        sa.Column("words_of_the_day", sa.String(length=20), nullable=False),
        sa.Column("weekly_goal", sa.Integer(), nullable=False),
        sa.Column("time_zone", sa.String(length=64), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("words_on_home IN ('calm', 'steady', 'intense')", name="ck_words_on_home"),
        sa.CheckConstraint("words_of_the_day IN ('calm', 'steady', 'intense')", name="ck_words_of_the_day"),
        sa.CheckConstraint("weekly_goal BETWEEN 1 AND 100", name="ck_weekly_goal"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("user_id", name="pk_user_preferences"),
    )


def downgrade() -> None:
    op.drop_table("user_preferences")
