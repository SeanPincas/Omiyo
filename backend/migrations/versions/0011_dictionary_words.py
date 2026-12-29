"""Add the dictionary, so a typed sound can offer its kanji.

The table starts empty. app.commands.import_dictionary fills it.

Revision ID: 0011_dictionary_words
Revises: 0010_tutorial_done
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0011_dictionary_words"
down_revision: Union[str, Sequence[str], None] = "0010_tutorial_done"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "dictionary_words",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("jmdict_id", sa.Integer(), nullable=False),
        sa.Column("written", sa.String(length=100), nullable=False),
        sa.Column("kana", sa.String(length=100), nullable=False),
        sa.Column("sound", sa.String(length=300), nullable=False),
        sa.Column("meaning", sa.String(length=300), nullable=False),
        sa.Column("has_kanji", sa.Boolean(), nullable=False),
        sa.Column("is_common", sa.Boolean(), nullable=False),
        sa.Column("meanings_count", sa.Integer(), nullable=False),
        sa.PrimaryKeyConstraint("id", name="pk_dictionary_words"),
        sa.UniqueConstraint("jmdict_id", "written", "kana", name="uq_dictionary_words_word"),
    )
    op.create_index("ix_dictionary_words_written", "dictionary_words", ["written"])
    op.create_index("ix_dictionary_words_sound", "dictionary_words", ["sound"])


def downgrade() -> None:
    op.drop_table("dictionary_words")
