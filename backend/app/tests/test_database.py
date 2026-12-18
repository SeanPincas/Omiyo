"""Database connectivity, migration, and model-registration tests."""

from sqlalchemy import inspect, text

from app.database import Base, SessionLocal, engine


def test_database_connection_is_available() -> None:
    # A real query verifies that the configured Docker PostgreSQL connection works.
    with SessionLocal() as db:
        assert db.execute(text("SELECT 1")).scalar_one() == 1


def test_users_table_exists_after_migration() -> None:
    # Migration checks protect the authentication foundation from accidental drift.
    inspector = inspect(engine)

    assert inspector.has_table("users")
    assert {column["name"] for column in inspector.get_columns("users")} >= {
        "id",
        "email",
        "display_name",
        "password_hash",
        "is_active",
        "created_at",
        "updated_at",
    }


def test_database_models_use_shared_metadata() -> None:
    # Alembic needs every model registered on the shared metadata object.
    assert "users" in Base.metadata.tables
