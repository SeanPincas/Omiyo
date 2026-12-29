"""Fills an empty dictionary when the API starts, in the background."""

import logging
from threading import Thread

from sqlalchemy import text

from .database import SessionLocal
from .services import dictionary_file
from .services.dictionary_service import is_empty, replace_dictionary

logger = logging.getLogger("uvicorn.error")

# Any number, as long as nothing else in Omiyo uses it
LOCK = 20261229


def fill_when_empty() -> None:
    try:
        with SessionLocal() as db:
            # With several API processes, only one does the work
            if not db.scalar(text("SELECT pg_try_advisory_xact_lock(:lock)"), {"lock": LOCK}) or not is_empty(db):
                return
            logger.info("The dictionary is empty. Filling it, which takes about a minute")
            if not dictionary_file.LOCAL_FILE.exists():
                dictionary_file.download()
            file = dictionary_file.read(dictionary_file.LOCAL_FILE.read_bytes())
            total = replace_dictionary(db, dictionary_file.words_in(file))
        logger.info("The dictionary is ready: %s words", f"{total:,}")
    except Exception as exc:  # The rest of Omiyo works without a dictionary
        logger.error("The dictionary could NOT be filled: %s", exc)


def fill_in_background() -> None:
    Thread(target=fill_when_empty, name="fill-dictionary", daemon=True).start()
