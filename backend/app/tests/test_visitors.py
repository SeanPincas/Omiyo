"""Tests for whose request limit a request counts toward, and for production settings."""

import pytest
from pydantic import ValidationError

from app.config import Settings, get_settings

KEY = "test-internal-key-that-is-long-enough"
LIMIT = get_settings().rate_limit_requests


@pytest.fixture
def internal_key(monkeypatch) -> None:
    monkeypatch.setattr(get_settings(), "internal_api_key", KEY)


def from_visitor(address: str, key: str = KEY) -> dict[str, str]:
    """Headers our SvelteKit server sends for a visitor."""

    return {"X-Internal-Key": key, "X-Visitor-Address": address}


def visit(client, headers: dict[str, str]) -> int:
    return client.get("/api/v1/health", headers=headers).status_code


def test_signed_in_users_have_separate_limits(client, user, other_user) -> None:
    # Both requests come from the same address, like everything the SvelteKit server sends.
    for _ in range(get_settings().rate_limit_requests):
        client.get("/api/v1/auth/me", headers=user)

    assert client.get("/api/v1/auth/me", headers=user).status_code == 429
    assert client.get("/api/v1/auth/me", headers=other_user).status_code == 200


def test_a_made_up_token_does_not_get_its_own_limit(client) -> None:
    statuses = [
        client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer made-up-{number}"}).status_code
        for number in range(get_settings().rate_limit_requests + 1)
    ]

    assert statuses[-1] == 429


@pytest.mark.usefixtures("internal_key")
def test_visitors_have_separate_limits(client) -> None:
    for _ in range(LIMIT):
        assert visit(client, from_visitor("203.0.113.1")) == 200

    assert visit(client, from_visitor("203.0.113.1")) == 429
    assert visit(client, from_visitor("203.0.113.2")) == 200


@pytest.mark.usefixtures("internal_key")
@pytest.mark.parametrize("key", ["", "wrong-key", "wröng".encode("latin-1")])
def test_a_made_up_visitor_address_is_ignored(client, key) -> None:
    statuses = [visit(client, from_visitor(f"203.0.113.{number}", key)) for number in range(LIMIT + 1)]

    assert statuses[-1] == 429


def test_visitor_address_is_ignored_when_no_key_is_set(client, monkeypatch) -> None:
    monkeypatch.setattr(get_settings(), "internal_api_key", None)
    statuses = [visit(client, from_visitor(f"203.0.113.{number}", key="")) for number in range(LIMIT + 1)]

    assert statuses[-1] == 429


@pytest.mark.usefixtures("internal_key")
def test_a_broken_visitor_address_is_ignored(client) -> None:
    statuses = [visit(client, from_visitor(f"not-an-address-{number}")) for number in range(LIMIT + 1)]

    assert statuses[-1] == 429


def test_production_needs_an_internal_key() -> None:
    production = {
        "app_env": "production",
        "app_debug": False,
        "clerk_publishable_key": "pk_live_example",
        "cors_origins": "https://omiyo.example",
    }

    with pytest.raises(ValidationError, match="INTERNAL_API_KEY"):
        Settings(**production, internal_api_key=None)
    with pytest.raises(ValidationError, match="INTERNAL_API_KEY"):
        Settings(**production, internal_api_key="short")
    assert Settings(**production, internal_api_key="k" * 40)


def test_production_needs_a_live_clerk_key() -> None:
    with pytest.raises(ValidationError, match="CLERK_PUBLISHABLE_KEY"):
        Settings(
            app_env="production",
            app_debug=False,
            cors_origins="https://omiyo.example",
            internal_api_key="k" * 40,
            clerk_publishable_key="pk_test_example",
        )
