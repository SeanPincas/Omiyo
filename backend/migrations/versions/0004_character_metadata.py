"""Create shared character metadata table.

Revision ID: 0004_character_metadata
Revises: 0003_entry_search_indexes
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0004_character_metadata"
down_revision: Union[str, Sequence[str], None] = "0003_entry_search_indexes"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "character_metadata",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("character", sa.String(length=8), nullable=False),
        sa.Column("script_type", sa.String(length=20), nullable=False),
        sa.Column("meanings", sa.JSON(), nullable=False),
        sa.Column("readings", sa.JSON(), nullable=False),
        sa.Column("radical", sa.String(length=8), nullable=True),
        sa.Column("stroke_count", sa.Integer(), nullable=True),
        sa.Column("jlpt_level", sa.Integer(), nullable=True),
        sa.Column("stroke_data", sa.JSON(), nullable=True),
        sa.Column("source", sa.String(length=100), nullable=False),
        sa.Column("source_url", sa.Text(), nullable=True),
        sa.Column("fetched_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(
            "script_type IN ('kanji', 'hiragana', 'katakana')",
            name="ck_character_metadata_script_type",
        ),
        sa.PrimaryKeyConstraint("id", name="pk_character_metadata"),
        sa.UniqueConstraint(
            "character", "script_type", name="uq_character_metadata_character_script"
        ),
    )
    op.create_index("ix_character_metadata_character", "character_metadata", ["character"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_character_metadata_character", table_name="character_metadata")
    op.drop_table("character_metadata")
