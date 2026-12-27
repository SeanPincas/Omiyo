"""Tests for error responses: one shape, readable from the browser, nothing private."""

import asyncio

import pytest

from app.config import get_settings
from app.main import app
from app.rate_limit import RateLimiter

ALLOWED_SITE = "http://localhost:5173"


@pytest.fixture(params=["with Redis", "without Redis"])
def limiter(request, monkeypatch) -> None:
    """Run a test once with the shared limiter and once with the local fallback."""

    if request.param == "without Redis":
        monkeypatch.setattr(app.state.limiter, "redis", None)
        monkeypatch.setattr(app.state.limiter, "local", {})


def cause_error(status: int, client, user, monkeypatch, headers: dict[str, str]):
    """Make the API answer with the given error status."""

    signed_in = {**user, **headers}
    if status == 401:
        return client.get("/api/v1/auth/me", headers=headers)
    if status == 404:
        return client.get("/api/v1/entries/999", headers=signed_in)
    if status == 405:
        return client.put("/api/v1/entries", headers=signed_in)
    if status == 409:
        category = client.get("/api/v1/categories", headers=user).json()[0]["id"]
        client.post("/api/v1/entries", json={"category_id": category, "kanji": "犬", "meaning": "dog"}, headers=user)
        return client.delete(f"/api/v1/categories/{category}", headers=signed_in)
    if status == 413:
        too_big = b"x" * (get_settings().max_request_body_bytes + 1)
        return client.post("/api/v1/entries", content=too_big, headers=signed_in)
    if status == 422:
        return client.post("/api/v1/categories", json={"name": ""}, headers=signed_in)
    if status == 429:
        for _ in range(get_settings().rate_limit_requests):
            client.get("/api/v1/health")
        return client.get("/api/v1/health", headers=headers)

    def fail(*args):
        raise RuntimeError("private detail")

    monkeypatch.setattr("app.api.v1.entries.list_entries", fail)
    return client.get("/api/v1/entries", headers=signed_in)


ERRORS = [
    (401, "UNAUTHORIZED"),
    (404, "NOT_FOUND"),
    (405, "METHOD_NOT_ALLOWED"),
    (409, "CONFLICT"),
    (413, "REQUEST_TOO_LARGE"),
    (422, "VALIDATION_ERROR"),
    (429, "TOO_MANY_REQUESTS"),
    (500, "INTERNAL_SERVER_ERROR"),
]


@pytest.mark.parametrize(("status", "code"), ERRORS)
def test_every_error_has_the_same_shape_and_is_readable_by_our_site(
    client, user, monkeypatch, status, code
) -> None:
    response = cause_error(status, client, user, monkeypatch, {"Origin": ALLOWED_SITE})

    assert response.status_code == status
    assert set(response.json()) == {"error"}
    error = response.json()["error"]
    assert error["code"] == code
    assert isinstance(error["message"], str) and error["message"]
    assert set(error) <= {"code", "message", "details"}
    assert response.headers["access-control-allow-origin"] == ALLOWED_SITE
    assert response.headers["X-Request-ID"]
    assert response.headers["X-Content-Type-Options"] == "nosniff"


@pytest.mark.parametrize(("status", "code"), ERRORS)
def test_other_sites_cannot_read_errors(client, user, monkeypatch, status, code) -> None:
    response = cause_error(status, client, user, monkeypatch, {"Origin": "https://other.example"})

    assert response.status_code == status
    assert "access-control-allow-origin" not in response.headers


def test_unknown_address_uses_the_same_shape(client) -> None:
    assert client.get("/api/v1/nothing-here").json()["error"]["code"] == "NOT_FOUND"


def test_unexpected_errors_hide_the_cause(client, user, monkeypatch, caplog) -> None:
    response = cause_error(500, client, user, monkeypatch, {})

    assert "private detail" not in response.text
    # The cause still has to reach our own logs.
    assert "private detail" in caplog.text


def test_validation_error_names_the_field(client, user, category_id) -> None:
    response = client.post(
        "/api/v1/entries",
        headers=user,
        json={"category_id": category_id(user), "kanji": "dog", "meaning": " "},
    )

    details = {item["field"]: item["message"] for item in response.json()["error"]["details"]}
    assert details == {"kanji": "This field needs kanji.", "meaning": "This field cannot be empty."}


@pytest.mark.parametrize(("field", "limit"), [("kanji", 100), ("meaning", 300)])
def test_text_that_is_too_long_gets_a_clear_message(client, user, category_id, field, limit) -> None:
    entry = {"category_id": category_id(user), "kanji": "犬", "meaning": "dog", field: "犬" * (limit + 1)}

    response = client.post("/api/v1/entries", headers=user, json=entry)

    assert response.json()["error"]["details"] == [
        {"field": field, "message": f"String should have at most {limit} characters"}
    ]


def test_rejected_text_is_not_repeated(client, user, caplog) -> None:
    with caplog.at_level("DEBUG"):
        response = client.post("/api/v1/categories", headers=user, json={"name": "private" * 20})

    assert response.status_code == 422
    assert "private" not in response.text
    assert "private" not in caplog.text


@pytest.mark.usefixtures("limiter")
def test_preflight_requests_are_not_counted(client) -> None:
    headers = {"Origin": ALLOWED_SITE, "Access-Control-Request-Method": "GET"}

    statuses = {client.options("/api/v1/entries", headers=headers).status_code for _ in range(200)}

    assert statuses == {200}


@pytest.mark.usefixtures("limiter")
def test_requests_are_limited(client, user) -> None:
    limit = get_settings().rate_limit_requests

    responses = [client.get("/api/v1/auth/me", headers=user) for _ in range(limit + 1)]

    assert {response.status_code for response in responses[:-1]} == {200}
    assert responses[-1].status_code == 429
    assert responses[-1].headers["Retry-After"] == str(get_settings().rate_limit_window_seconds)


def test_local_counts_restart_after_the_window_and_do_not_pile_up(monkeypatch) -> None:
    now = [0.0]
    monkeypatch.setattr("app.rate_limit.monotonic", lambda: now[0])
    monkeypatch.setattr("app.rate_limit.MAX_LOCAL_COUNTS", 3)
    limiter = RateLimiter(redis_url=None)

    def allows(key: str) -> bool:
        return asyncio.run(limiter.allows(key, limit=1, window_seconds=60))

    assert allows("sean")
    assert not allows("sean")
    allows("second")
    allows("third")

    now[0] = 61.0
    assert allows("sean")
    assert len(limiter.local) == 1
