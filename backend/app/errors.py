"""One error shape for the whole API.

    {"error": {"code": "NOT_FOUND", "message": "...", "details": [...]}}

"details" appears only when single fields are wrong.
"""

from http import HTTPStatus

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

# These names are fixed here because Python renames them between versions.
ERROR_CODES = {413: "REQUEST_TOO_LARGE", 422: "VALIDATION_ERROR"}


def error_response(
    status_code: int,
    message: str,
    details: list[dict[str, str | None]] | None = None,
    headers: dict[str, str] | None = None,
) -> JSONResponse:
    """Build an error response in the shared shape."""

    error = {"code": ERROR_CODES.get(status_code) or HTTPStatus(status_code).name, "message": message}
    if details:
        error["details"] = details
    return JSONResponse(status_code=status_code, content={"error": error}, headers=headers)


def _field_problem(error: dict) -> dict[str, str | None]:
    # Only the field name and the message go back. The submitted value, which may
    # be a password, is left out.
    location = [str(part) for part in error["loc"][1:]]
    return {"field": ".".join(location) or None, "message": error["msg"].removeprefix("Value error, ")}


def register_error_handlers(app: FastAPI) -> None:
    """Send every expected error in the shared shape."""

    @app.exception_handler(HTTPException)
    async def http_error_handler(_: Request, exc: HTTPException) -> JSONResponse:
        return error_response(exc.status_code, str(exc.detail), headers=exc.headers)

    @app.exception_handler(RequestValidationError)
    async def validation_error_handler(_: Request, exc: RequestValidationError) -> JSONResponse:
        return error_response(
            422, "The request contains invalid data.", [_field_problem(error) for error in exc.errors()]
        )
