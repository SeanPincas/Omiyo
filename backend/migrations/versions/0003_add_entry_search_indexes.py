"""Add PostgreSQL trigram indexes for entry search.

Revision ID: 0003_entry_search_indexes
Revises: 0002_categories_entries
"""

from typing import Sequence, Union

from alembic import op

revision: str = "0003_entry_search_indexes"
down_revision: Union[str, Sequence[str], None] = "0002_categories_entries"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")
    for column in ("kanji", "hiragana", "katakana", "romaji", "meaning"):
        op.create_index(
            f"ix_entries_{column}_trgm",
            "entries",
            [column],
            unique=False,
            postgresql_using="gin",
            postgresql_ops={column: "gin_trgm_ops"},
        )


def downgrade() -> None:
    for column in ("kanji", "hiragana", "katakana", "romaji", "meaning"):
        op.drop_index(f"ix_entries_{column}_trgm", table_name="entries")
