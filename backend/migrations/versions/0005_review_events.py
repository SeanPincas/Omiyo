"""Create lightweight review activity events.

Revision ID: 0005_review_events
Revises: 0004_character_metadata
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0005_review_events"
down_revision: Union[str, Sequence[str], None] = "0004_character_metadata"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "review_events",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("entry_id", sa.Integer(), nullable=False),
        sa.Column("source", sa.String(length=40), nullable=False),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.ForeignKeyConstraint(["entry_id"], ["entries.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_review_events"),
    )
    op.create_index("ix_review_events_user_reviewed_at", "review_events", ["user_id", "reviewed_at"])
    op.create_index("ix_review_events_user_entry", "review_events", ["user_id", "entry_id"])


def downgrade() -> None:
    op.drop_index("ix_review_events_user_entry", table_name="review_events")
    op.drop_index("ix_review_events_user_reviewed_at", table_name="review_events")
    op.drop_table("review_events")
