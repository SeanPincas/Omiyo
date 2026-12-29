"""Tests for updating the tables when the API starts."""

import pytest
from sqlalchemy import create_engine

from app import database_updates
from app.config import Settings
from app.database import engine
from app.database_updates import update_tables


@pytest.fixture
def upgrades(monkeypatch) -> list[str]:
    """Remember the updates instead of doing them."""

    done: list[str] = []
    monkeypatch.setattr(database_updates.command, "upgrade", lambda _, target: done.append(target))
    return done


def test_a_developers_computer_updates_its_tables(caplog) -> None:
    with caplog.at_level("INFO"):
        update_tables(engine, Settings(app_env="development", update_tables_on_start=True))
    assert "The database tables are up to date" in caplog.text


def test_a_live_site_never_does_it_by_itself(upgrades) -> None:
    live = Settings(
        app_env="production",
        app_debug=False,
        clerk_publishable_key="pk_live_test",
        internal_api_key="x" * 32,
        update_tables_on_start=True,
    )
    update_tables(engine, live)
    update_tables(engine, Settings(app_env="staging", update_tables_on_start=True))
    assert upgrades == []


def test_a_problem_does_not_stop_the_api(caplog, upgrades) -> None:
    nowhere = create_engine("postgresql+psycopg://omiyo:hidden-password@localhost:1/omiyo")
    update_tables(nowhere, Settings(app_env="development", update_tables_on_start=True))
    assert "could NOT be updated" in caplog.text
    assert "hidden-password" not in caplog.text
