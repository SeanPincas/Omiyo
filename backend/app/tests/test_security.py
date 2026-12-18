"""Tests for password hashing and access-token security helpers."""

import pytest
import jwt

from app.security import create_access_token, decode_access_token, hash_password, verify_password


def test_password_hashing_and_verification() -> None:
    # Passwords must be one-way hashes and only the original password verifies.
    password = "TestPassword123!"
    hashed = hash_password(password)

    assert hashed != password
    assert verify_password(password, hashed)
    assert not verify_password("wrong-password", hashed)


def test_access_token_round_trip() -> None:
    # A valid token must resolve back to the authenticated user identifier.
    token = create_access_token(user_id=42)

    assert decode_access_token(token) == 42


def test_invalid_access_token_is_rejected() -> None:
    # Invalid or tampered tokens must never produce an authenticated user.
    with pytest.raises(jwt.InvalidTokenError):
        decode_access_token("not-a-valid-token")
