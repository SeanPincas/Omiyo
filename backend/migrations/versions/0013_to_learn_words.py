"""Add the To learn list: words a user wants to add to the journal later.

Revision ID: 0013_to_learn_words
Revises: 0012_questions_on_home
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0013_to_learn_words"
down_revision: Union[str, Sequence[str], None] = "0012_questions_on_home"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "to_learn_words",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("category_id", sa.Integer(), nullable=True),
        sa.Column("kanji", sa.String(length=100), nullable=True),
        sa.Column("hiragana", sa.String(length=100), nullable=True),
        sa.Column("katakana", sa.String(length=100), nullable=True),
        sa.Column("meaning", sa.String(length=300), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("hiragana IS NOT NULL OR katakana IS NOT NULL", name="ck_to_learn_words_has_kana"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name="fk_to_learn_words_user", ondelete="CASCADE"),
        # A deleted category must not take the word with it
        sa.ForeignKeyConstraint(
            ["category_id"], ["categories.id"], name="fk_to_learn_words_category", ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id", name="pk_to_learn_words"),
        # Two empty kanji are also the same, so あか without kanji is in the list only once
        sa.UniqueConstraint(
            "user_id",
            "kanji",
            "hiragana",
            "katakana",
            name="uq_to_learn_words_word",
            postgresql_nulls_not_distinct=True,
        ),
    )
    op.create_index("ix_to_learn_words_category_id", "to_learn_words", ["category_id"])


def downgrade() -> None:
    op.drop_table("to_learn_words")
