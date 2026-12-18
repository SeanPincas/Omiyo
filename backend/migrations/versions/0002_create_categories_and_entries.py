"""Create categories and vocabulary entries.

Revision ID: 0002_categories_entries
Revises: 0001_create_users
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_categories_entries"
down_revision: Union[str, Sequence[str], None] = "0001_create_users"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "categories",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=80), nullable=False),
        sa.Column("slug", sa.String(length=100), nullable=False),
        sa.Column("description", sa.String(length=500), nullable=True),
        sa.Column("color", sa.String(length=32), nullable=True),
        sa.Column("icon", sa.String(length=50), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name="fk_categories_user_id_users", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_categories"),
        sa.UniqueConstraint("user_id", "slug", name="uq_categories_user_slug"),
    )
    op.create_index("ix_categories_user_id", "categories", ["user_id"], unique=False)

    op.create_table(
        "entries",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("category_id", sa.Integer(), nullable=False),
        sa.Column("kanji", sa.String(length=100), nullable=True),
        sa.Column("hiragana", sa.String(length=100), nullable=True),
        sa.Column("katakana", sa.String(length=100), nullable=True),
        sa.Column("romaji", sa.String(length=160), nullable=True),
        sa.Column("meaning", sa.String(length=300), nullable=False),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("example_sentence", sa.Text(), nullable=True),
        sa.Column("entry_type", sa.String(length=20), server_default="mixed", nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.CheckConstraint(
            "kanji IS NOT NULL OR hiragana IS NOT NULL OR katakana IS NOT NULL",
            name="ck_entries_has_japanese_text",
        ),
        sa.CheckConstraint(
            "entry_type IN ('kanji', 'hiragana', 'katakana', 'mixed')",
            name="ck_entries_entry_type",
        ),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name="fk_entries_user_id_users", ondelete="CASCADE"),
        sa.ForeignKeyConstraint(
            ["category_id"], ["categories.id"], name="fk_entries_category_id_categories", ondelete="RESTRICT"
        ),
        sa.PrimaryKeyConstraint("id", name="pk_entries"),
    )
    op.create_index("ix_entries_user_id", "entries", ["user_id"], unique=False)
    op.create_index("ix_entries_category_id", "entries", ["category_id"], unique=False)
    op.create_index("ix_entries_user_category", "entries", ["user_id", "category_id"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_entries_user_category", table_name="entries")
    op.drop_index("ix_entries_category_id", table_name="entries")
    op.drop_index("ix_entries_user_id", table_name="entries")
    op.drop_table("entries")
    op.drop_index("ix_categories_user_id", table_name="categories")
    op.drop_table("categories")
