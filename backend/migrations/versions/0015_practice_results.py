"""Keep finished games and quiet practice, for the numbers on the Practice page.

Revision ID: 0015_practice_results
Revises: 0014_words_per_page
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0015_practice_results"
down_revision: Union[str, Sequence[str], None] = "0014_words_per_page"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "practice_games",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("key", sa.Uuid(), nullable=False),
        sa.Column("game", sa.String(length=20), nullable=False),
        sa.Column("form", sa.String(length=20), nullable=False),
        sa.Column("rank", sa.String(length=1), nullable=False),
        sa.Column("turns", sa.Integer(), nullable=False),
        sa.Column("right_turns", sa.Integer(), nullable=False),
        sa.Column("lives_lost", sa.Integer(), nullable=False),
        sa.Column("played_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("game IN ('karuta', 'shiritori', 'pairs', 'odd')", name="ck_practice_games_game"),
        sa.CheckConstraint("form IN ('hiragana', 'katakana', 'kanji')", name="ck_practice_games_form"),
        sa.CheckConstraint("rank IN ('S', 'A', 'B', 'C', 'D', 'E')", name="ck_practice_games_rank"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name="fk_practice_games_user", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_practice_games"),
        sa.UniqueConstraint("user_id", "key", name="uq_practice_games_key"),
    )
    op.create_table(
        "practice_answers",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("game_id", sa.Integer(), nullable=False),
        sa.Column("entry_id", sa.Integer(), nullable=True),
        sa.Column("category_id", sa.Integer(), nullable=True),
        sa.Column("written", sa.String(length=100), nullable=False),
        sa.Column("is_right", sa.Boolean(), nullable=False),
        sa.ForeignKeyConstraint(
            ["game_id"], ["practice_games.id"], name="fk_practice_answers_game", ondelete="CASCADE"
        ),
        # A deleted word or category must not take away what was learned
        sa.ForeignKeyConstraint(
            ["entry_id"], ["entries.id"], name="fk_practice_answers_entry", ondelete="SET NULL"
        ),
        sa.ForeignKeyConstraint(
            ["category_id"], ["categories.id"], name="fk_practice_answers_category", ondelete="SET NULL"
        ),
        sa.PrimaryKeyConstraint("id", name="pk_practice_answers"),
    )
    op.create_index("ix_practice_answers_game_id", "practice_answers", ["game_id"])
    op.create_index("ix_practice_answers_entry_id", "practice_answers", ["entry_id"])
    op.create_index("ix_practice_answers_category_id", "practice_answers", ["category_id"])
    op.create_table(
        "quiet_practices",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("user_id", sa.Integer(), nullable=False),
        sa.Column("kind", sa.String(length=20), nullable=False),
        sa.Column("result", sa.String(length=20), nullable=True),
        sa.Column("practiced_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("kind IN ('drawing', 'scramble', 'omikuji')", name="ck_quiet_practices_kind"),
        sa.ForeignKeyConstraint(["user_id"], ["users.id"], name="fk_quiet_practices_user", ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id", name="pk_quiet_practices"),
    )
    op.create_index("ix_quiet_practices_user_id_kind", "quiet_practices", ["user_id", "kind"])
    # The form chosen last, for every game and in every browser
    op.add_column(
        "user_preferences",
        sa.Column("practice_form", sa.String(length=20), server_default="hiragana", nullable=False),
    )
    op.alter_column("user_preferences", "practice_form", server_default=None)
    op.create_check_constraint(
        "ck_practice_form", "user_preferences", "practice_form IN ('hiragana', 'katakana', 'kanji')"
    )


def downgrade() -> None:
    op.drop_column("user_preferences", "practice_form")
    op.drop_table("quiet_practices")
    op.drop_table("practice_answers")
    op.drop_table("practice_games")
