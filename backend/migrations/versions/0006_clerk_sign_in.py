"""Use Clerk for sign-in: users keep a Clerk ID instead of email, name and password.

Accounts made before Clerk cannot sign in anymore. Their words are not deleted. They
stay in the database under a "before-clerk-" ID.
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0006_clerk_sign_in"
down_revision: Union[str, Sequence[str], None] = "0005_review_events"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("clerk_id", sa.String(length=255), nullable=True))
    op.execute("UPDATE users SET clerk_id = 'before-clerk-' || id")
    op.alter_column("users", "clerk_id", nullable=False)
    op.create_index(op.f("ix_users_clerk_id"), "users", ["clerk_id"], unique=True)
    op.drop_index(op.f("ix_users_email"), table_name="users")
    op.drop_column("users", "email")
    op.drop_column("users", "display_name")
    op.drop_column("users", "password_hash")


def downgrade() -> None:
    # The removed details are gone, so the old columns come back with placeholders.
    op.add_column("users", sa.Column("email", sa.String(length=320), nullable=True))
    op.add_column("users", sa.Column("display_name", sa.String(length=80), nullable=True))
    op.add_column("users", sa.Column("password_hash", sa.String(length=255), nullable=True))
    op.execute("UPDATE users SET email = id || '@removed.invalid', display_name = 'Removed', password_hash = ''")
    for column in ("email", "display_name", "password_hash"):
        op.alter_column("users", column, nullable=False)
    op.create_index(op.f("ix_users_email"), "users", ["email"], unique=True)
    op.drop_index(op.f("ix_users_clerk_id"), table_name="users")
    op.drop_column("users", "clerk_id")
