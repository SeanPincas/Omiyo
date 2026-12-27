"""Checks Clerk sign-in tokens.

Clerk signs every token with a private key. The matching public key is on Clerk's
site for our app, so the API can check a token without knowing any Clerk secret.
"""

import base64
import binascii
from threading import Lock
from time import monotonic

import httpx
import jwt

from .config import get_settings

# Waiting between downloads means made-up tokens cannot make us call Clerk nonstop.
SECONDS_BETWEEN_DOWNLOADS = 10
# Small clock differences between Clerk and this computer are normal.
CLOCK_DIFFERENCE_SECONDS = 5


class ClerkUnavailableError(Exception):
    """Clerk is not set up, or its public keys cannot be reached."""


def clerk_address(publishable_key: str | None) -> str:
    """Read our app's Clerk address from the publishable key, which contains it."""

    try:
        encoded = (publishable_key or "").split("_", 2)[2]
        address = base64.b64decode(encoded + "=" * (-len(encoded) % 4)).decode()
    except (IndexError, binascii.Error, UnicodeDecodeError):
        address = ""
    if not address.endswith("$"):
        raise ClerkUnavailableError("PUBLIC_CLERK_PUBLISHABLE_KEY is missing or not a Clerk key.")
    return f"https://{address[:-1]}"


class ClerkKeys:
    """Keeps Clerk's public keys, and downloads them again when a new one appears."""

    def __init__(self) -> None:
        self._keys: dict[str, jwt.PyJWK] = {}
        self._next_download = 0.0
        self._lock = Lock()

    def get(self, key_id: str, address: str) -> jwt.PyJWK:
        with self._lock:
            if key_id not in self._keys and monotonic() >= self._next_download:
                self._next_download = monotonic() + SECONDS_BETWEEN_DOWNLOADS
                self._keys = self._download(address)
            if not self._keys:
                raise ClerkUnavailableError("Clerk's public keys could not be downloaded.")
            if key_id not in self._keys:
                raise jwt.InvalidTokenError("Unknown signing key.")
            return self._keys[key_id]

    def _download(self, address: str) -> dict[str, jwt.PyJWK]:
        try:
            response = httpx.get(f"{address}/.well-known/jwks.json", timeout=5)
            response.raise_for_status()
            return {key.key_id: key for key in jwt.PyJWKSet.from_dict(response.json()).keys if key.key_id}
        except (httpx.HTTPError, ValueError, jwt.PyJWTError):
            # Keys we already have stay valid while Clerk is out of reach.
            return self._keys


clerk_keys = ClerkKeys()


def verify_token(token: str) -> str:
    """Return the Clerk user ID, or raise jwt.InvalidTokenError."""

    settings = get_settings()
    address = clerk_address(settings.clerk_publishable_key)
    key = clerk_keys.get(jwt.get_unverified_header(token).get("kid") or "", address)
    claims = jwt.decode(
        token,
        key,
        algorithms=["RS256"],
        issuer=address,
        leeway=CLOCK_DIFFERENCE_SECONDS,
        options={"require": ["exp", "nbf", "iss", "sub"]},
    )
    # Clerk leaves "azp" out when the browser hides its address, so only a wrong one fails.
    if "azp" in claims and claims["azp"] not in settings.cors_origin_list:
        raise jwt.InvalidTokenError("The token was made for another site.")
    if claims.get("sts") == "pending":
        raise jwt.InvalidTokenError("The sign-in is not finished.")
    return claims["sub"]
