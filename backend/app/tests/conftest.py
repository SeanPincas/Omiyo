"""Shared test setup.

Tests use their own PostgreSQL database and their own Redis database, so running
them never touches development data. Start the containers, then run:

    docker compose exec backend pytest
"""

import base64
import json
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url

from app.config import get_settings

TEST_DATABASE = "omiyo_test"
TEST_REDIS_DATABASE = 15
BACKEND_DIR = Path(__file__).resolve().parents[2]

# Switch to the test databases before any other app module is imported, because
# app.database and app.main read the settings as soon as they load.
_development = get_settings()
_server_url = make_url(_development.database_url)
os.environ["DATABASE_URL"] = _server_url.set(database=TEST_DATABASE).render_as_string(hide_password=False)
os.environ["REDIS_URL"] = (
    make_url(_development.redis_url or "redis://localhost:6379")
    .set(database=str(TEST_REDIS_DATABASE))
    .render_as_string(hide_password=False)
)
os.environ["FILL_EMPTY_DICTIONARY"] = "false"
os.environ["UPDATE_TABLES_ON_START"] = "false"
get_settings.cache_clear()

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from redis import Redis  # noqa: E402

from app import clerk  # noqa: E402
from app.database import Base, engine  # noqa: E402
from app.main import app  # noqa: E402

CLERK_ADDRESS = "https://test.clerk.accounts.dev"
PUBLISHABLE_KEY = "pk_test_" + base64.b64encode(b"test.clerk.accounts.dev$").decode()
PRIVATE_KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)
KEY_ID = "test-key"
PUBLIC_KEY = {
    **json.loads(jwt.algorithms.RSAAlgorithm.to_jwk(PRIVATE_KEY.public_key())),
    "kid": KEY_ID,
    "alg": "RS256",
    "use": "sig",
}


@pytest.fixture(scope="session", autouse=True)
def test_database():
    """Create an empty test database with the real migrations, then remove it."""

    # Never let a settings mistake point the cleanup below at another database.
    assert engine.url.database == TEST_DATABASE

    server = create_engine(_server_url.set(database="postgres"), isolation_level="AUTOCOMMIT")
    with server.connect() as connection:
        connection.execute(text(f"DROP DATABASE IF EXISTS {TEST_DATABASE} WITH (FORCE)"))
        connection.execute(text(f"CREATE DATABASE {TEST_DATABASE}"))

    # Without alembic.ini, Alembic leaves logging alone. Its logging setup would
    # silence the loggers that tests need to read.
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIR / "migrations"))
    command.upgrade(config, "head")

    yield

    engine.dispose()
    with server.connect() as connection:
        connection.execute(text(f"DROP DATABASE IF EXISTS {TEST_DATABASE} WITH (FORCE)"))
    server.dispose()


@pytest.fixture(scope="session")
def redis():
    """Return the test Redis database."""

    connection = Redis.from_url(os.environ["REDIS_URL"], decode_responses=True)
    assert connection.connection_pool.connection_kwargs["db"] == TEST_REDIS_DATABASE
    yield connection
    connection.close()


@pytest.fixture(autouse=True)
def clean_data(test_database, redis):
    """Start every test with empty tables and no saved request limits."""

    tables = ", ".join(table.name for table in Base.metadata.sorted_tables)
    with engine.begin() as connection:
        connection.execute(text(f"TRUNCATE {tables} RESTART IDENTITY CASCADE"))
    redis.flushdb()


@pytest.fixture(scope="session")
def client(test_database):
    """Return one API client for the whole run.

    The app keeps its Redis connections open between requests, and those belong
    to a single event loop. A new client per test would break them.
    """

    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture(scope="session", autouse=True)
def fake_clerk():
    """Stand in for Clerk: the same kind of tokens, signed with a key made for this run."""

    keys = clerk.ClerkKeys()
    keys._download = lambda address: {KEY_ID: jwt.PyJWK.from_dict(PUBLIC_KEY)}
    clerk.clerk_keys = keys
    get_settings().clerk_publishable_key = PUBLISHABLE_KEY


@pytest.fixture
def make_token():
    """Return a function that signs a Clerk token. Claims can be changed by name."""

    def _make_token(clerk_id: str = "user_sean", key=PRIVATE_KEY, key_id: str = KEY_ID, **changes) -> str:
        now = datetime.now(timezone.utc)
        claims = {
            "sub": clerk_id,
            "iss": CLERK_ADDRESS,
            "azp": "http://localhost:5173",
            "iat": now,
            "nbf": now,
            "exp": now + timedelta(minutes=1),
            **changes,
        }
        claims = {name: value for name, value in claims.items() if value is not None}
        return jwt.encode(claims, key, algorithm="RS256", headers={"kid": key_id})

    return _make_token


@pytest.fixture
def sign_in(make_token):
    """Return a function that signs a person in and returns their headers."""

    return lambda clerk_id: {"Authorization": f"Bearer {make_token(clerk_id)}"}


@pytest.fixture
def user(sign_in) -> dict[str, str]:
    return sign_in("user_sean")


@pytest.fixture
def other_user(sign_in) -> dict[str, str]:
    return sign_in("user_other")


@pytest.fixture
def category_id(client):
    """Return a function that finds one of a user's categories by name."""

    def _category_id(headers: dict[str, str], name: str = "Animals") -> int:
        categories = client.get("/api/v1/categories", headers=headers).json()
        return next(category["id"] for category in categories if category["name"] == name)

    return _category_id


@pytest.fixture
def add_entry(client, category_id):
    """Return a function that saves a word. Fields can be changed or added by name."""

    def _add_entry(headers: dict[str, str], category: str = "Animals", **fields) -> dict:
        values = {"kanji": "犬", "hiragana": "いぬ", "romaji": "inu", "meaning": "dog", **fields}
        response = client.post(
            "/api/v1/entries",
            headers=headers,
            json={"category_id": category_id(headers, category), **values},
        )
        assert response.status_code == 201, response.text
        return response.json()

    return _add_entry
