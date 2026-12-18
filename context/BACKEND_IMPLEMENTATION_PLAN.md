# Omiyo Backend Implementation Plan

This document is the living implementation log for the Omiyo backend. It records the agreed architecture, current phase, completed steps, decisions, and upcoming work.

## Project stack

```text
Frontend:   SvelteKit + SCSS
Backend:    Python + FastAPI
Database:   PostgreSQL
ORM:        SQLAlchemy
Migrations: Alembic
Server:     Uvicorn
Testing:    Pytest
```

## Current status

```text
Current phase: Phase 0 — foundation and preparation
Status:        Started
Last updated: 2026-12-18
```

The current work is focused on backend preparation. The SvelteKit frontend will be developed separately.

## Repository structure

```text
Omiyo/
├── frontend/       SvelteKit application
├── backend/        FastAPI application and database layer
├── context/        Planning, decisions, and implementation logs
└── README.md       Project overview
```

## Working rules

1. Do not mix frontend components with backend code.
2. Do not place database queries directly inside API route functions.
3. Keep request and response validation in Pydantic schemas.
4. Keep business logic in service modules.
5. Keep database structure changes inside Alembic migrations.
6. Do not hardcode secrets or database credentials.
7. Add tests for important business rules and API behavior.
8. Update this document after completing each meaningful backend step.
9. Keep the API independent of frontend visual design decisions.

## Phase 0 — Foundation and preparation

### Objective

Prepare a clean, repeatable backend foundation before implementing product features.

### Steps

- [x] Confirm the technology stack.
- [x] Agree on root-level `frontend`, `backend`, and `context` folders.
- [x] Create the initial project folders.
- [x] Create this living implementation plan.
- [x] Remove the old React/Vite scaffold; the project is now starting cleanly.
- [x] Create backend Python project configuration.
- [x] Create a `.env.example` file.
- [x] Decide the local PostgreSQL setup: Docker Compose is prepared for local development.
- [x] Add Docker Compose for development database.
- [ ] Define the initial API version prefix: `/api/v1`.
- [ ] Define the initial database naming conventions.
- [x] Define authentication timing: authentication comes before vocabulary data.

### Expected result

At the end of Phase 0, the repository should have a clean backend starting point, documented environment variables, and an agreed local database workflow.

### Phase 0 progress log

#### 2026-12-18

- Created root-level `frontend`, `backend`, and `context` folders.
- Added root `.gitignore`.
- Added root `.env.example`.
- Added Docker Compose PostgreSQL service.
- Added backend Python package metadata and dependency list.
- Added minimal FastAPI application.
- Added `GET /api/v1/health`.
- Added the first health endpoint test.
- Added placeholder package folders for API routes, models, schemas, services, and migrations.
- Confirmed Docker and Docker Compose are available.
- Python 3.15.3 is installed and the backend virtual environment has been created at `backend/.venv`.
- Docker is installed, but Docker Desktop's engine must be started before PostgreSQL can run.
- Docker Desktop is running and the `omiyo-postgres` container is healthy on port `5432`.
- Added a development API container with a bind-mounted backend and Uvicorn hot reload.
- Verified `GET /api/v1/health` through `http://localhost:8000`.
- Removed the old React/Vite starter project after confirming it was only a Vite scaffold with basic pages and components.

## Phase 1 — FastAPI skeleton

### Objective

Create a running FastAPI application with configuration, health checks, and database connectivity.

### Planned structure

```text
backend/
├── pyproject.toml
├── requirements.txt
├── alembic.ini
├── migrations/
│   └── versions/
└── app/
    ├── __init__.py
    ├── main.py
    ├── config.py
    ├── database.py
    ├── dependencies.py
    ├── api/
    │   └── v1/
    │       └── router.py
    ├── models/
    ├── schemas/
    ├── services/
    └── tests/
```

### Steps

- [x] Create a Python virtual environment.
- [x] Add FastAPI, Uvicorn, SQLAlchemy, Alembic, PostgreSQL driver, and Pydantic settings.
- [x] Create `app/main.py`.
- [x] Add application configuration.
- [x] Add CORS configuration for the SvelteKit development server.
- [x] Add `GET /api/v1/health`.
- [x] Add database dependency placeholder; SQLAlchemy engine/session wiring remains in the database phase.
- [x] Verify that FastAPI starts successfully.
- [x] Verify that the health endpoint responds.
- [x] Add basic JSON error handlers.
- [x] Add API router structure.
- [x] Add Pytest configuration and health test.

### Expected result

The API starts locally and exposes a working health endpoint. The application can connect to PostgreSQL without containing product-specific feature logic yet.

### Phase 1 completion log

#### 2026-12-18

- Added environment-backed `Settings` using Pydantic Settings.
- Added configurable CORS origins for SvelteKit.
- Moved the health endpoint into the versioned API router.
- Added validation and unexpected-error JSON handlers.
- Added a database dependency boundary for later SQLAlchemy wiring.
- Verified one backend test passes inside Docker.
- Verified `GET /api/v1/health` returns HTTP 200.
- Verified CORS allows `http://localhost:5173`.

## Phase 2 — Authentication foundation

### Objective

Establish the user identity and ownership foundation before creating vocabulary data.

### Steps

- [x] Choose local email/password authentication for the first version.
- [x] Add the user model and migration.
- [x] Add registration and login.
- [x] Hash passwords securely with Argon2.
- [x] Add the current-user dependency for protected routes.
- [x] Add authentication schemas and error responses.
- [x] Add access-token generation and validation with JWT.
- [x] Add logout strategy: client discards the stateless JWT; revocation can be added later.
- [x] Add password and token security tests.
- [x] Verify unauthenticated requests return `401`.
- [x] Verify invalid credentials return `401`.
- [x] Verify authenticated user isolation boundary through `/auth/me`.

### Expected result

The backend can identify the current user before vocabulary entries and categories are implemented. Every future user-owned record will have a reliable owner.

### Phase 2 completion log

#### 2026-12-18

- Added `User` SQLAlchemy model.
- Added Alembic migration `0001_create_users`.
- Added local registration and login endpoints.
- Added Argon2 password hashing through `pwdlib`.
- Added JWT access-token creation and validation.
- Added protected `/api/v1/auth/me` endpoint.
- Added stateless logout endpoint and documented revocation follow-up.
- Verified registration, authenticated user lookup, unauthenticated access, and invalid login against Docker PostgreSQL.
- Verified the `users` table exists in PostgreSQL.

## Phase 3 — Database foundation

### Objective

Define the initial database models and establish migration workflows.

### Initial models

- `User`
- `Category`
- `Entry`

Review and memory-game models will be added after the vocabulary core is working.

### Initial relationships

```text
User 1 ──── many Categories
User 1 ──── many Entries
Category 1 ──── many Entries
```

### Steps

- [x] Create SQLAlchemy declarative base.
- [x] Create the `users` model.
- [ ] Create the `categories` model.
- [ ] Create the `entries` model.
- [x] Add primary keys and timestamps.
- [x] Add database naming conventions for future foreign keys and constraints.
- [x] Add the users unique email index.
- [x] Create the initial Alembic migration.
- [x] Run the initial migration against local PostgreSQL.
- [x] Verify the users table manually and through tests.
- [x] Add database connection and session tests.

### Phase 3 progress log

#### 2026-12-18

- Added shared SQLAlchemy metadata naming conventions.
- Configured a pooled PostgreSQL engine and request-scoped session factory.
- Added database connection and users-table tests.
- Confirmed Alembic is at head `0001_create_users`.
- Confirmed `alembic check` reports no schema drift.
- Confirmed PostgreSQL contains `users` and `alembic_version` tables.

## Phase 4 — Vocabulary and category API

### Objective

Make the core vocabulary journal usable through a stable API.

### Entry fields

```text
id
user_id
category_id
kanji
hiragana
katakana
romaji
meaning
notes
example_sentence
entry_type
created_at
updated_at
```

### Validation rules

- At least one of `kanji`, `hiragana`, or `katakana` must be present.
- `meaning` is required for a complete entry.
- `entry_type` must be `kanji`, `hiragana`, `katakana`, or `mixed`.
- A category must belong to the current user.
- Users must not access another user’s entries.
- Text fields should be normalized consistently.

### Planned endpoints

```text
GET    /api/v1/categories
POST   /api/v1/categories
GET    /api/v1/categories/{category_id}
PATCH  /api/v1/categories/{category_id}
DELETE /api/v1/categories/{category_id}

GET    /api/v1/entries
POST   /api/v1/entries
GET    /api/v1/entries/{entry_id}
PATCH  /api/v1/entries/{entry_id}
DELETE /api/v1/entries/{entry_id}
```

### Steps

- [x] Create category schemas.
- [x] Create entry schemas.
- [x] Create category service.
- [x] Create entry service.
- [x] Add category routes.
- [x] Add entry routes.
- [x] Add consistent error responses.
- [x] Add validation and database constraints.
- [x] Seed ready-made categories for newly registered users.
- [x] Add API and database tests.
- [x] Test the API manually through the running Docker API.

### Phase 4 completion log

#### 2026-12-18

- Added `Category` and `Entry` SQLAlchemy models.
- Added migration `0002_categories_entries`.
- Added category and entry request/response schemas.
- Added category and entry services.
- Added authenticated CRUD endpoints.
- Added search, category filter, entry-type filter, sorting, and pagination.
- Added ownership checks for categories and entries.
- Added Japanese-text validation and database check constraints.
- Added ten ready-made categories for newly registered users.
- Verified the full category and vocabulary flow through the Docker API.
- Verified invalid entries return `422 VALIDATION_ERROR`.

## Phase 5 — Search and organization

### Objective

Support the vocabulary index and frontend browsing requirements.

### Planned capabilities

- Search kanji, hiragana, katakana, romaji, meaning, and notes.
- Filter by category.
- Filter by entry type.
- Sort by newest, oldest, or alphabetical.
- Paginate results.
- Return category counts.
- Detect possible duplicate entries.

### Phase 5 status

- [x] Search kanji, hiragana, katakana, romaji, meaning, notes, and example sentences.
- [x] Filter by category.
- [x] Filter by entry type.
- [x] Sort by newest, oldest, or alphabetical.
- [x] Paginate results.
- [x] Return vocabulary statistics grouped by entry type and category.
- [x] Detect duplicate candidates through a dedicated endpoint.
- [x] Add PostgreSQL trigram search indexes.
- [x] Verify the feature flow through the Docker API.

### Phase 5 completion log

#### 2026-12-18

- Added `GET /api/v1/entries/stats`.
- Added `GET /api/v1/entries/duplicates`.
- Added oldest-entry sorting.
- Added category and entry-type statistics.
- Added PostgreSQL `pg_trgm` search indexes for Japanese text, romaji, and meaning.
- Verified search statistics, duplicate detection, pagination, and sorting with a temporary local test account.

### Planned query parameters

```text
GET /api/v1/entries?search=dog
GET /api/v1/entries?category_id=animals
GET /api/v1/entries?entry_type=kanji
GET /api/v1/entries?sort=newest&page=1&page_size=20
```

### Steps

- [ ] Define pagination response schema.
- [ ] Add search service.
- [ ] Add database indexes for common searches.
- [ ] Add filter and sort validation.
- [ ] Add category count queries.
- [ ] Add search and pagination tests.

## Phase 6 — Japanese text services

### Objective

Add optional Japanese-specific processing without coupling it tightly to the core database logic.

### Possible capabilities

- Detect kanji, hiragana, and katakana.
- Normalize Japanese text.
- Validate writing-system fields.
- Provide assisted entry-type detection.
- Prepare input for future reading lookup.
- Connect to a dictionary or character metadata source.

### Planned module

```text
backend/app/services/japanese_text_service.py
```

### Steps

- [x] Define the supported text-processing behavior.
- [x] Add unit tests for character detection.
- [x] Add normalization rules.
- [x] Add `POST /api/v1/japanese/analyze`.
- [x] Normalize vocabulary text before persistence.
- [x] Correct Katakana-block punctuation handling for `・`.
- [ ] Decide whether romaji generation is automatic, manual, or optional.
- [ ] Evaluate dictionary and stroke-order data sources.

### Phase 6A completion log

#### 2026-12-18

- Added deterministic Japanese text detection and normalization.
- Added entry-type suggestions from populated writing fields.
- Added Japanese analysis schemas and API endpoint.
- Verified mixed kanji and hiragana input through the live Docker API.
- Verified 11 backend tests pass.

Phase 6C remains for dictionary, kanji metadata, and stroke-order sources.

### Phase 6B status — reading and romaji assistance

- [x] Select Modified Hepburn as the initial romanization convention.
- [x] Convert basic hiragana and katakana.
- [x] Convert dakuten and handakuten sounds.
- [x] Convert combination sounds such as `きゃ`, `しゅ`, and `ちょ`.
- [x] Handle small `っ` gemination.
- [x] Handle long-vowel marks such as `ー`.
- [x] Preserve kanji and punctuation instead of guessing their readings.
- [x] Add `POST /api/v1/japanese/romanize`.
- [x] Keep romaji assistance optional so manual user input is not overwritten.
- [x] Add conversion and API tests.

### Phase 6B completion log

#### 2026-12-18

- Added deterministic Modified Hepburn conversion service.
- Added kana normalization and conversion for common Japanese sound patterns.
- Verified `コーヒー` converts to `koohii` through the live Docker API.
- Verified 17 backend tests pass.

### Phase 6C foundation status

- [x] Add shared character metadata model.
- [x] Add meanings, readings, radical, stroke count, JLPT level, and stroke-data fields.
- [x] Add provider-neutral dictionary interface.
- [x] Add metadata persistence service.
- [x] Add `GET /api/v1/japanese/characters/{character}`.
- [x] Add migration `0004_character_metadata`.
- [x] Return an explicit `404` when metadata has not been imported.
- [x] Verify 12 backend tests and Alembic schema consistency.

The external dictionary, kanji, and stroke-order provider is still intentionally unselected. The next decision is which approved source will populate this table.

## Phase 7 — Reviews and memory game

### Objective

Use the user’s vocabulary entries to create calm, non-competitive review and matching activities.

### Memory-game principles

```text
No leaderboard
No permanent numeric scores
No answer-speed pressure
No automatic failure history
No competitive streak requirement
```

The user should see a temporary practice summary and letter rating after a game, but numeric scores and answer results should disappear when the session ends.

### Qualitative game rating

Each temporary game session may receive one letter rating:

```text
E → D → C → B → A → S
```

The rating is feedback, not a rank. It should not be placed on a leaderboard or compared with other users.

Suggested meaning:

- `S` — exceptional recall
- `A` — strong recall
- `B` — good progress
- `C` — developing recall
- `D` — needs another review
- `E` — gentle restart recommended

The backend may use the temporary answers internally to choose a rating, but it should not expose or persist a numeric score. The rating itself should remain session-only unless the user later explicitly enables rating history.

### Practice set options

- A selected category
- General practice using entries from all categories
- A selected number of cards
- A selected matching mode

`category_id` is optional for a general practice set. A missing category filter means all eligible user entries can be selected.

### Supported matching modes

- Japanese word to English meaning
- English meaning to Japanese word
- Kanji to hiragana
- Kana to romaji
- Japanese word to category

The backend should only include entries that contain the data required for the selected mode.

### Temporary game state

Game state should live in a short-lived Redis session. It should not be stored
as a permanent PostgreSQL score record or exposed in a client-readable token.

The temporary result can show:

```text
Remembered: 6
To review: 2
Total practiced: 8
```

Use supportive language such as “to review” instead of “failed.”

### Lightweight review history

Review history and statistics can still exist without storing scores. Store only that the user practiced an entry:

```text
ReviewEvent
-----------
id
user_id
entry_id
source
reviewed_at
```

Do not store:

- Correct or incorrect answer
- Numeric score
- Historical letter rating
- Ranking
- Response time
- Failure count
- Competitive streak

This allows Omiyo to show:

- Recently reviewed words
- Last reviewed date per entry
- Number of practice events
- Words practiced in a date range
- Categories practiced recently
- Simple activity totals

### Planned review-history endpoints

```text
POST /api/v1/reviews/events
GET  /api/v1/reviews/history
GET  /api/v1/reviews/stats
```

The review-history endpoints describe learning activity, not performance ranking.

The first persistent scoring draft was intentionally removed before migration because the agreed product direction does not store game scores or answer outcomes.

### Planned endpoints

```text
POST /api/v1/games/sessions
POST /api/v1/games/sessions/{session_id}/answers
POST /api/v1/games/sessions/{session_id}/complete
```

Game-session endpoints may use temporary signed state or frontend-managed state. They should not create permanent score or rating records.

### Phase 7 implementation stages

#### Phase 7A — Temporary memory game

- [x] Generate category-based practice sets.
- [x] Generate general practice sets across all categories.
- [x] Support the initial matching modes.
- [x] Evaluate answers during the active session.
- [x] Return a temporary qualitative `E`–`S` rating.
- [x] Show words that need another look.
- [x] Keep game state in a short-lived Redis session bound to the user.
- [x] Do not persist scores or answer outcomes.

Implementation note: Phase 7A uses `/api/v1/games/sessions` to create a temporary
practice set. Redis stores the active session for 30 minutes, while the frontend
receives only an opaque session ID and public prompts. PostgreSQL is used only
to read vocabulary and categories and to record lightweight review activity;
no game or scoring migration is created.

Phase 7A status: complete on 2026-12-18. The implementation has 19 passing
backend tests, a successful local API smoke test, and no persistent game tables.

#### Phase 7B — Lightweight review activity

- [x] Add `ReviewEvent` model and migration.
- [x] Record that an entry was practiced without recording performance.
- [x] Add review-history endpoint.
- [x] Add activity statistics endpoint.
- [x] Add recently reviewed entries through newest-first history.
- [x] Add category activity summaries.

Implementation note: `ReviewEvent` stores only `user_id`, `entry_id`, `source`,
and `reviewed_at`. Completing a memory game records its practiced entries with
source `memory_game`; the rating and answer outcomes are not stored. Manual
activity can be recorded with `POST /api/v1/reviews/events`.

Phase 7B status: complete on 2026-12-18. The migration is applied, the backend
test suite passes, and a local memory-game smoke test confirmed review history
and statistics are returned correctly.

## Phase 8 — Production readiness

### Objective

Prepare the application for multiple users and deployment.

### Steps

#### Phase 8A — API and runtime hardening

- [x] Complete ownership checks for user-owned categories, entries, games, and review events.
- [x] Add process-local rate limiting for the first deployment shape.
- [x] Add structured JSON logging and request IDs.
- [x] Add production configuration validation.
- [x] Add secure CORS restrictions for production.
- [x] Add security response headers.
- [x] Add request-size limits.
- [x] Add configurable database connection pooling.

The rate limiter uses Redis when configured, with an in-memory fallback for
local resilience. The Redis-backed limiter is required when running multiple
API replicas.

Phase 8A status: complete on 2026-12-18. The backend test suite passes and
Alembic reports no new migration operations.

#### Phase 8B — Deployment operations and observability

- [x] Add shared Redis-backed rate limiting for multi-process deployments.
- [x] Add stricter rate limits for login and registration.
- [ ] Add account lockout or cooldown after repeated failed logins.
- [ ] Add email verification and bot protection for registration.
- [ ] Add database backup strategy.
- [ ] Add deployment configuration.
- [ ] Add health and readiness checks.
- [ ] Add error monitoring.
- [ ] Add API documentation guidance.
- [ ] Add CI test workflow.
- [ ] Add production environment documentation.
- [ ] Add database migration deployment process.

Authentication is intentionally not delayed. It is part of the foundation and must be working before vocabulary creation is exposed.

## Current decisions log

### 2026-12-18

- Confirmed SvelteKit for the frontend.
- Confirmed SCSS for frontend styling.
- Confirmed FastAPI and Python for the backend.
- Confirmed PostgreSQL for persistent storage.
- Confirmed SQLAlchemy and Alembic for database access and migrations.
- Removed the previous notebook-card visual direction.
- Frontend visual implementation will be handled separately.
- Backend work will begin with structure, configuration, database setup, models, and API foundations.
- Authentication will be implemented before the vocabulary API.

## Decisions still needed

- [x] Remove the old React/Vite scaffold.
- [x] Use Docker PostgreSQL for local development.
- [ ] Choose local authentication or an external provider.
- [ ] Decide whether example sentences are part of the first entry form.
- [ ] Decide whether romaji is manually entered or automatically assisted.
- [ ] Decide which dictionary and stroke-order sources are acceptable.

## Definition of backend MVP

The backend MVP is complete when the SvelteKit frontend can:

1. Create a category.
2. Create a vocabulary entry.
3. Retrieve entries.
4. Search and filter entries.
5. Update an entry.
6. Delete an entry safely.
7. Receive predictable validation errors.
8. Persist data in PostgreSQL.

Memory games, review scheduling, dictionary lookup, and stroke-order support can be built on top of this authenticated vocabulary foundation.
