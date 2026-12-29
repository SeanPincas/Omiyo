"""Brings the tables up to date when the API starts on a developer's computer.

A live site never does this by itself. There, a person updates the database on purpose, after a backup.
"""

import logging
from pathlib import Path

from alembic import command
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from sqlalchemy import Engine

from .config import Settings

logger = logging.getLogger("uvicorn.error")

MIGRATIONS = Path(__file__).resolve().parents[1] / "migrations"


def _version(engine: Engine) -> str | None:
    with engine.connect() as connection:
        return MigrationContext.configure(connection).get_current_revision()


def update_tables(engine: Engine, settings: Settings) -> None:
    if settings.app_env != "development" or not settings.update_tables_on_start:
        return
    # Without alembic.ini, Alembic leaves the log messages of the API alone
    config = Config()
    config.set_main_option("script_location", str(MIGRATIONS))
    try:
        before = _version(engine)
        command.upgrade(config, "head")
        after = _version(engine)
    except Exception as exc:  # The API still starts, so the message can be read and the rest works
        logger.error("The database tables could NOT be updated: %s", exc)
        return
    if after != before:
        logger.info("The database tables are updated: %s to %s", before or "empty", after)
    else:
        logger.info("The database tables are up to date (%s)", after)
