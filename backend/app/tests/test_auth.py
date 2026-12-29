"""Tests for Clerk sign-in: which tokens count, and what happens on the first visit."""

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

import httpx
import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from sqlalchemy import text

from app import clerk
from app.config import get_settings
from app.database import SessionLocal
from app.models.user import User
from app.services.category_service import DEFAULT_CATEGORIES, create_default_categories
from app.services.user_service import get_or_create_user
from app.tests.conftest import PUBLIC_KEY

ME = "/api/v1/auth/me"
PAST = datetime.now(timezone.utc) - timedelta(minutes=5)
FUTURE = datetime.now(timezone.utc) + timedelta(minutes=5)


def status(client, token: str) -> int:
    return client.get(ME, headers={"Authorization": f"Bearer {token}"}).status_code


def test_first_visit_creates_the_user_with_the_ready_made_categories(client, user) -> None:
    categories = client.get("/api/v1/categories", headers=user).json()

    assert len(categories) == len(DEFAULT_CATEGORIES) == 16
    assert "Daily Life" in {category["name"] for category in categories}
    # Coming back does not create anything again.
    assert client.get(ME, headers=user).json() == client.get(ME, headers=user).json()
    assert len(client.get("/api/v1/categories", headers=user).json()) == 16


def test_two_first_requests_at_once_make_one_user() -> None:
    # The Home page asks for several things at the same time, also on the first visit.
    with SessionLocal() as faster, SessionLocal() as slower, ThreadPoolExecutor(1) as pool:
        first = User(clerk_id="user_new")
        faster.add(first)
        faster.flush()
        # The slower request does not see the unsaved user, so it tries to create it too.
        waiting = pool.submit(get_or_create_user, slower, "user_new")
        with pytest.raises(TimeoutError):
            waiting.result(timeout=0.5)
        create_default_categories(faster, first.id)

        assert waiting.result(timeout=5).id == first.id
        assert slower.scalar(text("SELECT count(*) FROM categories")) == 16


def test_each_person_is_a_separate_user(client, user, other_user) -> None:
    assert client.get(ME, headers=user).json()["id"] != client.get(ME, headers=other_user).json()["id"]


def test_only_the_clerk_id_is_stored() -> None:
    with SessionLocal() as db:
        columns = db.scalars(
            text("SELECT column_name FROM information_schema.columns WHERE table_name = 'users'")
        ).all()

    assert set(columns) == {"id", "clerk_id", "is_active", "created_at", "updated_at"}


def test_token_without_a_site_is_accepted(client, make_token) -> None:
    # Clerk leaves it out when the browser hides its address.
    assert status(client, make_token(azp=None)) == 200


@pytest.mark.parametrize(
    "changes",
    [
        {"exp": PAST},
        {"nbf": FUTURE},
        {"azp": "https://other.example"},
        {"iss": "https://other-app.clerk.accounts.dev"},
        {"sts": "pending"},
        {"exp": None},
        {"iss": None},
        {"key_id": "unknown"},
        {"key": rsa.generate_private_key(public_exponent=65537, key_size=2048)},
    ],
    ids=["expired", "too early", "other site", "other app", "unfinished", "no expiry", "no app", "unknown key", "forged"],
)
def test_wrong_tokens_are_refused(client, make_token, changes) -> None:
    assert status(client, make_token(**changes)) == 401


def test_other_kinds_of_tokens_are_refused(client, make_token) -> None:
    claims = jwt.decode(make_token(), options={"verify_signature": False})
    unsigned = jwt.encode(claims, None, algorithm="none", headers={"kid": "test-key"})
    shared_secret = jwt.encode(claims, "a-secret-that-is-long-enough-for-hs256", headers={"kid": "test-key"})

    assert status(client, "not-a-token") == 401
    assert status(client, unsigned) == 401
    assert status(client, shared_secret) == 401
    assert client.get(ME).status_code == 401


def test_switched_off_user_is_refused(client, user) -> None:
    client.get(ME, headers=user)
    with SessionLocal() as db:
        db.execute(text("UPDATE users SET is_active = false"))
        db.commit()

    assert client.get(ME, headers=user).status_code == 401


def test_missing_clerk_setup_is_not_reported_as_a_wrong_sign_in(client, user, monkeypatch) -> None:
    monkeypatch.setattr(get_settings(), "clerk_publishable_key", None)

    response = client.get(ME, headers=user)

    assert response.status_code == 503
    assert response.json()["error"]["code"] == "SERVICE_UNAVAILABLE"


@pytest.mark.parametrize("key", [None, "", "pk_test_", "pk_test_bm90LWEta2V5", "nonsense", "pk_test_%%%"])
def test_broken_publishable_key_is_explained(key) -> None:
    with pytest.raises(clerk.ClerkUnavailableError, match="PUBLIC_CLERK_PUBLISHABLE_KEY"):
        clerk.clerk_address(key)


def test_keys_download_only_when_needed(monkeypatch) -> None:
    downloads: list[str] = []
    online = True

    def fake_get(url: str, timeout: int) -> httpx.Response:
        downloads.append(url)
        if not online:
            raise httpx.ConnectError("offline")
        return httpx.Response(200, json={"keys": [PUBLIC_KEY]}, request=httpx.Request("GET", url))

    now = [1000.0]
    monkeypatch.setattr("app.clerk.httpx.get", fake_get)
    monkeypatch.setattr("app.clerk.monotonic", lambda: now[0])
    keys = clerk.ClerkKeys()

    keys.get("test-key", "https://a.example")
    keys.get("test-key", "https://a.example")
    assert downloads == ["https://a.example/.well-known/jwks.json"]

    # Made-up keys do not cause a download each time.
    for _ in range(5):
        with pytest.raises(jwt.InvalidTokenError):
            keys.get("made-up", "https://a.example")
    assert len(downloads) == 1

    # A new key does, and keys we have survive Clerk being offline.
    now[0] += clerk.SECONDS_BETWEEN_DOWNLOADS
    online = False
    with pytest.raises(jwt.InvalidTokenError):
        keys.get("made-up", "https://a.example")
    assert len(downloads) == 2
    assert keys.get("test-key", "https://a.example")
