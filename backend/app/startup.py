"""Messages shown in the terminal when the API starts."""

import logging

from sqlalchemy import Engine, text
from sqlalchemy.exc import SQLAlchemyError

from .clerk import ClerkUnavailableError, clerk_address

# Uvicorn's own logger keeps these lines readable beside its startup messages.
logger = logging.getLogger("uvicorn.error")


def log_startup(engine: Engine, app_url: str, clerk_publishable_key: str | None) -> None:
    """Show where the API is, and whether PostgreSQL and Clerk are ready."""

    logger.info("Omiyo backend: %s/docs", app_url)
    try:
        logger.info("Clerk is set up (%s)", clerk_address(clerk_publishable_key))
    except ClerkUnavailableError as exc:
        logger.error("Clerk is NOT set up, so nobody can sign in: %s", exc)
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        # Report it and keep running, so the API recovers once the database is back.
        logger.error("PostgreSQL is NOT reachable (database: %s): %s", engine.url.database, exc)
    else:
        logger.info("PostgreSQL is healthy (database: %s)", engine.url.database)
