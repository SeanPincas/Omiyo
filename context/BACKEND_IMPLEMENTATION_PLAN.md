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
Current phase: Phase 9 — fixes before the frontend
Status:        Complete. Sean tests it by hand through the frontend
Last updated: 2026-12-26
```

Phases 1 to 7 and 8A are built, apart from the open items listed in each phase.
Phase 9 fixes the problems found in the 2026-12-26 review. Phase 12, Launch,
comes last of all.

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
- [x] Define the initial API version prefix: `/api/v1`.
- [x] Define the initial database naming conventions.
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
- [x] Create the `categories` model.
- [x] Create the `entries` model.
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
- Added ready-made categories for newly registered users. Since 2026-12-28 there are sixteen,
  each with a single topic. Migration `0009` splits the old combined ones.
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

- [x] Define pagination response schema.
- [x] Add search service.
- [x] Add database indexes for common searches.
- [x] Add filter and sort validation.
- [x] Add category count queries.
- [x] Add search and pagination tests.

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
- [x] Decide whether romaji generation is automatic, manual, or optional. It is suggested from kana, and the user can change it.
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
- [x] Add account lockout or cooldown after repeated failed logins. Clerk handles sign-in attempts.
- [x] Add email verification and bot protection for registration. Clerk handles this. Check its settings before launch.

The open steps moved to **Phase 12: Launch**, the last phase.

Authentication is intentionally not delayed. It is part of the foundation and must be working before vocabulary creation is exposed.

## Phase 9 — Fixes before the frontend

### Objective

Fix the problems found on 2026-12-26 before the frontend depends on them. No new
features.

**Status: complete on 2026-12-26. 222 automated tests pass on a separate copy.** Sean
chose to test by hand later, through the frontend screens.

### How to work through this

1. Do one step at a time, in order.
2. Write the test first and see it fail. Then fix the code and see it pass.
3. Tick an item only after its check passes.
4. Keep rules in `services/` or `schemas/`, not in route files.
5. Run the whole test suite at the end of every step.

### What was found

Each item was reproduced on a throwaway copy with a temporary database. The real
project was not touched.

| # | Problem | What happens now | Step |
|---|---|---|---|
| 1 | Meaning with only spaces | `500` instead of a clear `422` | 2 |
| 2 | Editing an entry with `meaning`, `category_id` or `entry_type` set to null | `500` | 2 |
| 3 | Editing a category with `name` set to null | `500` | 2 |
| 4 | Category name or display name with only spaces | Saved as blank | 2 |
| 5 | `kanji: "dog"` is accepted when another field has Japanese. Hiragana is accepted in the katakana field | Saved | 2 |
| 6 | 犬 with いぬ is typed `mixed` | The kanji filter does not find 犬 | 2 |
| 7 | Searching `%` | Matches every entry | 2 |
| 8 | Validation errors repeat what was sent | A rejected password comes back in the response | 3 |
| 9 | `429` and `500` responses have no CORS headers | The browser hides the real error | 3 |
| 10 | Browser preflight requests count toward the limit | Normal use reaches `429` sooner | 3 |
| 11 | Without Redis, the stricter login limit is not used | 15 wrong logins in a row, none blocked | 3 |
| 12 | Small vowels in loanwords | パーティー → `paateィ`, ファイル → `fuァiru`, チェック → `chiェkku` | 4 |
| 13 | Game answers must match the full meaning | `dog` is wrong when the meaning is `dog, hound` | 5 |
| 14 | Sign-in lasts 60 minutes and cannot be renewed | Users are signed out while working | 6 |
| 15 | No tests for sign-in, categories, entries or a full game | These problems were not caught | 1 |

### Decisions

All four were approved on 2026-12-26.

| | Question | Decision |
|---|---|---|
| D1 | What should the kanji, hiragana and katakana filters show? | Every entry that has that writing. 犬 with いぬ appears under both. `mixed` keeps its current meaning |
| D2 | How strict is each writing field? | It must contain its own script. The kanji field may also have kana, as in 食べる. Letters and numbers are fine beside it, as in Tシャツ |
| D3 | Which game answers count as correct? | Any one meaning from a list split by `,` `;` or `/`. Ignore capitals, extra spaces and a leading `a`, `an`, `the` or `to` |
| D4 | How long does sign-in last? | 7 days, kept in an `httpOnly` cookie by the SvelteKit server, so page scripts cannot read it. Signing out clears it. Cancelling a stolen token early comes later, in Phase 8B |

### Step 1: Test safety net

Goal: problems show up before they reach the browser.
Needs: nothing.
Touches: `backend/app/tests/`

- [x] 1.1 Shared test setup with a separate test database and temporary
      Redis. Check: running tests leaves the development data unchanged.
- [x] 1.2 Sign-in tests: register, login, wrong password, `/auth/me`.
      Check: they pass on today's code.
- [x] 1.3 Category and entry tests: create, list, edit, delete, and one user
      cannot see another's data. Check: they pass on today's code.
- [x] 1.4 One full game: start, answer, complete, activity recorded.
      Check: it passes, and no score is stored.

Done when: `pytest` covers every main route and passes.

**Done on 2026-12-26.** 74 tests pass, up from 19.

- Run them with `docker compose exec backend pytest` while the containers are up.
- Tests create a database called `omiyo_test`, use Redis database 15, and remove
  the test database at the end.
- Sean ran them in his own Docker on 2026-12-26: 74 passed.
- The known problems in the table above are not tested yet. Each gets its test in
  the step that fixes it.
- Added at Sean's request: when the API starts, the terminal shows its address and
  whether PostgreSQL is healthy. The code is in `app/startup.py`. The address is
  the `APP_URL` setting.

### Step 2: Vocabulary and category rules

Goal: bad input gets a clear message, and filters find the right words.
Needs: Step 1, D1 and D2.
Touches: `schemas/entry.py`, `schemas/category.py`, `schemas/auth.py`,
`services/entry_service.py`, `services/japanese_text_service.py`

- [x] 2.1 Reject blank text in required fields, after trimming. Check: blank
      meaning, category name and display name return `422`.
- [x] 2.2 Reject null for fields that cannot be empty when editing. Check:
      all four cases return `422`, and leaving a field out still works.
- [x] 2.3 Check each writing field against D2. Check: `dog` in kanji and いぬ
      in katakana return `422`. 食べる and Tシャツ are accepted.
- [x] 2.4 Change the filters to follow D1. Check: 犬 with いぬ appears under
      kanji and hiragana.
- [x] 2.5 Treat `%` and `_` as normal characters in search and duplicate
      checks. Check: searching `%` finds only entries that contain it.
- [x] 2.6 Look for saved entries that break the new rules, and list them for
      Sean. Check: nothing is changed or deleted automatically.

Done when: problems 1 to 7 have passing tests.

**Done on 2026-12-26.** The field rules are in `schemas/text.py`. Hiragana words may use
the long mark, as in らーめん. To list saved words that break the rules, run
`docker compose exec backend python -m app.commands.check_entries`. Sean still has to run it
on his own database.

### Step 3: Errors, CORS and limits

Goal: the frontend can always read the real error.
Needs: Step 1.
Touches: `main.py`, `middleware.py`, `errors.py`

- [x] 3.1 Remove submitted values from validation errors. Keep the field name
      and message. Check: a rejected password is not in the response or logs.
- [x] 3.2 Make every response carry CORS headers. Check: `413`, `422`, `429`
      and `500` all have them for an allowed site, and not for others.
- [x] 3.3 Do not count preflight requests. Check: 200 in a row never return
      `429`.
- [x] 3.4 Use the stricter login limit without Redis too. Check: the 11th try
      within a minute returns `429`.
- [x] 3.5 Use one error shape everywhere: `error.code`, `error.message` and
      optional `error.details`. Check: `401`, `404`, `409`, `413`, `422`, `429`
      and `500` match.

Done when: problems 8 to 11 have passing tests.

**Done on 2026-12-26.** The counting is in `rate_limit.py`, and the error shape is in
`errors.py`. The frontend plan lists every error code.

### Step 4: Romaji

Goal: loanwords convert correctly.
Needs: Step 1.
Touches: `services/romaji_service.py`

- [x] 4.1 Add small-vowel sounds: ファ フィ フェ フォ, ティ ディ トゥ ドゥ,
      シェ ジェ チェ, ウィ ウェ ウォ, ヴァ ヴィ ヴェ ヴォ. Check: パーティー →
      `paatii`, ファイル → `fairu`, チェック → `chekku`, ジェット → `jetto`.
- [x] 4.2 Check that words that work today stay the same. Check: コーヒー →
      `koohii`, がっこう → `gakkou`, こんや → `kon'ya`.
- [x] 4.3 Save a shared list of words with their romaji. The landing page
      word box will use the same list in its tests. Check: backend tests read it.

Done when: problem 12 has passing tests.

**Done on 2026-12-26.** The shared list is `backend/app/tests/data/romaji_words.json`. A
few related sounds were added too, such as デュ, フュ, クォ and ツァ.

### Step 5: Game answers

Goal: a fair answer is accepted.
Needs: Step 1 and D3.
Touches: `services/ephemeral_game_service.py`, and a new file for the answer rules

- [x] 5.1 Move answer checking into its own small service file. Check: the
      current game tests still pass.
- [x] 5.2 Apply D3 to English meanings only. Check: `dog` and `hound` are
      correct for `dog, hound`. `do` is wrong.
- [x] 5.3 Keep reading, romaji and category answers exact, apart from
      capitals and spaces. Check: いぬ does not match いね.

Done when: problem 13 has passing tests, and answers are still never stored.

**Done on 2026-12-26.** The rules are in `services/game_answer_service.py`. Several listed
meanings together, such as `hound, dog`, are also accepted.

### Step 6: Sign-in for the frontend

Goal: users stay signed in safely.
Needs: Step 3 and D4.
Touches: `config.py`, `security.py`, `middleware.py`, `.env.example`

- [x] 6.1 Make the sign-in length a setting, with D4 as the default. Check: a
      new token expires when expected.
- [x] 6.2 Write down how the SvelteKit server stores and sends the token.
      Check: the frontend plan can use it without guessing.
- [x] 6.3 Limit signed-in users by account, and login tries by email and
      address. All requests will come from the SvelteKit server, so limiting by
      address alone would make everyone share one limit. Check: two users do not
      use up each other's limit.
- [x] 6.4 Accept a forwarded visitor address only from our own server. Check:
      a made-up address header is ignored.

Done when: problem 14 is solved and the cookie plan is written.

**Done on 2026-12-26.** Section 7 of the frontend plan has the cookie and header details.
Settings: `ACCESS_TOKEN_MINUTES` and `INTERNAL_API_KEY`.

- Login allows 10 tries a minute per email and address together, so nobody can lock out
  another person. One address trying many emails meets the general limit of 120 a minute.
  Phase 8B adds a cooldown for repeated failures.
- Registration allows 10 tries a minute per address.

### Step 7: Notes match the code

Goal: the next session can trust the documents.
Needs: Steps 1 to 6.

- [x] 7.1 Update `README.md`: current state, how to run migrations and tests.
      Check: a fresh copy starts by following only the README.
- [x] 7.2 Tidy the unticked steps in this plan that are already done. Check:
      every open box is really open.
- [x] 7.3 Make the chatbot plan follow the no-saved-scores rule. Check: it no
      longer stores scores.

**Done on 2026-12-26.** README steps were checked with the same commands on a separate copy,
without Docker.

### Noticed, not changed

- Line breaks in notes and example sentences are saved as spaces. Decide before the
  add-word form is built.
- Impossible numbers, such as `/entries/99999999999`, and hidden null characters in text
  return `500` instead of `404` or `422`. Nothing is saved or leaked.

### Not included

- Account lockout, email verification, backups, monitoring and deployment. These
  stay in Phase 12.
- Dictionary data, stroke order and the chatbot.
- Cleaning up code that works and is not part of a step.

### Phase 9 is complete when

Every step is ticked and all tests pass. Sean tries registering, adding, editing and
finding a word, and playing one game once the frontend screens exist. Next is
[FRONTEND_IMPLEMENTATION_PLAN.md](./FRONTEND_IMPLEMENTATION_PLAN.md).

## Phase 10: Dictionary for the word field

Goal: a typed sound offers its kanji and meanings. はし gives 橋, 箸 and 端.
Needs: Phase 9. Build it before frontend Phase 6.
Source: JMdict, kept in our own database. Approved by Sean on 2026-12-27. Since 2026-12-29 the full
English file, about 190,000 words, because the common one lacks words like ラムネ. Common words come first.

- [x] Step 1: Table (migration 0011) and file. An empty dictionary fills itself when the API starts
      (`app/dictionary_startup.py`), from `backend/data/jmdict-eng.json.zip`, or from the internet when
      that file is missing. `app/commands/import_dictionary.py` updates it. The English file is from
      https://github.com/scriptin/jmdict-simplified. Write the version and date in
      `docs/DATA_SOURCES_AND_LICENSES.md`, and count the words and the different kanji.
      Check: running it twice leaves no doubles.
- [x] Step 2: Find words by sound and by writing. Common words first. `GET /dictionary/words`.
      Check: はし, hashi and 橋 each give the right words, and ひとけ and にんき both
      belong to 人気.
- [ ] Step 3: Split the sound per kanji, such as 写 しゃ and 真 しん. JMdict does not do this.
      When it cannot be split, as in 大人, leave it for the whole word.
      Check: a list of difficult words, approved by Sean.
- [ ] Step 4: A monthly update, as the licence asks. Users' saved words never change.
      Check: an update that fails keeps the old words.
- [ ] Step 5: Credit on the site.
      Check: it follows https://www.edrdg.org/edrdg/licence.html

Done when: the word field works with real words instead of sample words.

## Phase 11: Preferences and stats for Home

Goal: everything the Home page and its stats card show. The design is in Phase 5 of
`FRONTEND_IMPLEMENTATION_PLAN.md`.

- [x] Step 1: User preferences. Table `user_preferences`, and `GET` and `PATCH /preferences`:
      words on Home, words of the day, weekly goal and time zone.
      Check: tests in `test_preferences.py`. A user without a row has the defaults.
- [ ] Step 2: Word of the day from the dictionary. Needs: Phase 10. Until then the website
      uses its own list of common words, `commonWords.ts`.
- [x] Step 3: Streaks, weekly goal progress, activity per day, and words over time.
      Days follow the user's time zone. `GET /progress`, in `progress_service.py`.
- [x] Step 4: Kana progress and kanji collected, from the user's own words. Same address.
- [ ] Step 5: Words to review.
- [x] Step 6: Words per practice round, the Words page view, the English of an example, and
      icons for the ready-made categories. Migration `0008`.

Done when: Home and the stats card use real numbers only.

## Phase 12: Launch

The last phase. It starts only when every other phase here and in
`FRONTEND_IMPLEMENTATION_PLAN.md` is done. Replaces the open steps of Phase 8B.

Already done on 2026-12-29: safety headers on every page
(`frontend/src/lib/server/safetyHeaders.ts`), sign-ins made for another site are refused
by the website too, and Docker opens the website and API to this computer only, and the database and Redis to nobody.

### Step 1: Address and sign-in

- [ ] Get Omiyo's own domain, with https.
- [ ] Clerk production mode on that domain, with new keys. Development mode puts a
      sign-in token in a link for a moment, so never launch with it.
- [ ] Own Google, Facebook and X apps and keys for production.
- [ ] Check Clerk's email verification and bot protection settings.
- [ ] Check that Clerk shows no paid features before going live. Sean wants to stay on the free
      plan, so Clerk's multi-factor options (Clerk Pro) stay off.
- [ ] Check that Clerk's Device Trust is on in production too. It is free, and on in Development
      mode: a password login on a new device also asks for a code from their email.
- [ ] Set `ORIGIN` for the website to its real https address. Sign-in is refused without it.
- [ ] Set `CORS_ORIGINS` for the backend to the same address.

Sean pastes every key himself, into the server's settings. Never into chat or Git.

### Step 2: Database and servers

- [ ] A strong database password and a password for Redis. Neither is open to the internet.
- [ ] Production images, without the development servers.
- [ ] Deployment configuration, and how database migrations run on the server. They run by themselves in
      development only, so on the server a person runs them after a backup.
- [ ] Database backups, and one test that a backup can be restored.
- [ ] Health and readiness checks, and error monitoring.
- [ ] Tests run by themselves on GitHub before each deployment.

### Step 3: Safety

- [ ] A full content security policy for scripts, tested with Clerk.
- [ ] Check the website's and the backend's packages for known security problems.
      The backend's were not checked yet.
- [ ] 2-step verification on Sean's Google, GitHub, Clerk and hosting accounts.
- [ ] Decide: delete a user's words when they delete their account.
- [ ] Privacy and Terms pages are online.

### Step 4: Notes and last check

- [ ] Write down the production settings and how to use the API.
- [ ] Sign up, add a word, sign out and sign in on the real address, on a computer and a phone.

## Current decisions log

### 2026-12-27

- Sean wants streaks, stats and user preferences. See Phase 11.
- Sean added a small dictionary to the first version. See Phase 10.
- Sean chose Clerk for sign-in. It replaced our own email and password sign-in,
  including D4 and the login limits from Phase 9, Step 6. Older notes above about
  passwords and `SECRET_KEY` are history. The code is in `app/clerk.py`. See
  Phase 2 of `FRONTEND_IMPLEMENTATION_PLAN.md`.

### 2026-12-26

- Design A was chosen for the landing page. See `LANDING_PAGE_DESIGN_HANDOFF.md`.
- Backend problems are fixed before the frontend starts.
- Phase 9 decisions D1 to D4 were approved.
- The landing page and the Home page are separate. The Home page is where signed-in
  users use the real features.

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
- [x] Choose local authentication or an external provider. Local email and password.
- [x] Decide whether example sentences are part of the first entry form. Yes, as an optional field.
- [x] Decide whether romaji is manually entered or automatically assisted. Suggested, and the user can change it.
- [x] Decide which dictionary is acceptable. JMdict, common words. See Phase 10.
- [ ] Decide which stroke-order source is acceptable.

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
