"""Works out who sent a request, so each person gets their own request limit."""

import hmac
from ipaddress import ip_address

import jwt
from fastapi import Request
from starlette.concurrency import run_in_threadpool

from .clerk import ClerkUnavailableError, verify_token
from .config import get_settings


def visitor_address(request: Request) -> str:
    """Return the visitor's address.

    Visitors reach the API through the SvelteKit server, so it passes their address
    on. Anyone can send that header, so it only counts together with the secret key
    that the two servers share.
    """

    connected = request.client.host if request.client else "unknown"
    expected_key = get_settings().internal_api_key
    sent_key = request.headers.get("X-Internal-Key", "")
    if not expected_key or not hmac.compare_digest(sent_key.encode(), expected_key.encode()):
        return connected
    try:
        return str(ip_address(request.headers.get("X-Visitor-Address", "")))
    except ValueError:
        return connected


async def visitor_key(request: Request) -> str:
    """Return the account for a signed-in request, or the address for any other."""

    scheme, _, token = request.headers.get("Authorization", "").partition(" ")
    if scheme.lower() == "bearer":
        try:
            # In a thread, because checking may have to download Clerk's keys.
            return f"user:{await run_in_threadpool(verify_token, token)}"
        except (jwt.InvalidTokenError, ClerkUnavailableError):
            pass
    return f"address:{visitor_address(request)}"
