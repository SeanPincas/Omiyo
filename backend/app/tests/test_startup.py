"""Tests for the messages shown when the API starts."""

from sqlalchemy import create_engine

from app.database import engine
from app.startup import log_startup
from app.tests.conftest import PUBLISHABLE_KEY


def test_startup_shows_address_and_what_is_ready(caplog) -> None:
    with caplog.at_level("INFO"):
        log_startup(engine, "http://localhost:8000", PUBLISHABLE_KEY)

    assert "Omiyo backend: http://localhost:8000/docs" in caplog.messages
    assert "PostgreSQL is healthy (database: omiyo_test)" in caplog.messages
    assert "Clerk is set up (https://test.clerk.accounts.dev)" in caplog.messages


def test_startup_reports_problems_without_stopping(caplog) -> None:
    # Port 1 never has a database behind it.
    unreachable = create_engine("postgresql+psycopg://omiyo:hidden-password@localhost:1/omiyo")

    log_startup(unreachable, "http://localhost:8000", None)

    assert "PostgreSQL is NOT reachable (database: omiyo)" in caplog.text
    assert "hidden-password" not in caplog.text
    assert "Clerk is NOT set up" in caplog.text
