# Omiyo

Omiyo is a Japanese vocabulary website where users record and organize Japanese words, phrases, hiragana, katakana, and kanji that they have learned.

The name **Omiyo** is a coined name inspired by *omoi* (thoughts and things worth remembering) and *yomi* (reading). It represents the product idea of learning gently and remembering Japanese naturally.

The product is a vocabulary management and review tool, not a full course like Duolingo. Users provide the learning content, and Omiyo organizes it for search, review, AI assistance, and future memory activities.

> Omiyo — Learn gently. Remember naturally.

## Technology stack

```text
Frontend:   SvelteKit + SCSS
Backend:    Python + FastAPI
Database:   PostgreSQL
ORM:        SQLAlchemy
Migrations: Alembic
Server:     Uvicorn
Testing:    Pytest
AI:         Claude API through FastAPI
```

## Reference data and API sources

Omiyo will use a combination of local Japanese-language datasets and the Claude API. The Japanese reference data will be downloaded, imported, and served from PostgreSQL rather than fetched from an external API for every user request.

### JMdict

JMdict will be the primary vocabulary dictionary source for:

- Japanese words
- Hiragana readings
- English meanings
- Parts of speech
- Multiple word senses
- Usage labels

Source: [JMdict / EDRDG](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project)

### KANJIDIC2

KANJIDIC2 will provide individual kanji metadata:

- Kanji meanings
- On’yomi readings
- Kun’yomi readings
- Stroke count
- Radical information
- Grade information
- Frequency information
- JLPT-related metadata

Source: [KANJIDIC2 / EDRDG](https://www.edrdg.org/kanjidic/kanjidic2_ov_legacy.html)

### KanjiVG

KanjiVG will provide stroke-order data:

- SVG stroke paths
- Stroke direction
- Stroke sequence
- Character components
- Radical/component information

Source: [KanjiVG](https://kanjivg.tagaini.net/)

### Claude API

The Claude API will be used through FastAPI for interactive learning features:

- Japanese explanations
- Translation assistance
- Conversation practice
- Personalized vocabulary tests
- Review feedback

The Claude API key will remain on the backend and will never be exposed to the SvelteKit frontend.

### Data and licensing requirements

JMdict and KANJIDIC2 are used according to the EDRDG license. KanjiVG is distributed under CC BY-SA 3.0. Omiyo must preserve attribution, include source references, and keep the applicable license information with imported data.

Reference data should be documented in:

```text
docs/DATA_SOURCES_AND_LICENSES.md
```

The backend will eventually provide import commands such as these. They do not exist yet:

```bash
python -m app.commands.import_jmdict
python -m app.commands.import_kanjidic
python -m app.commands.import_kanjivg
```

The planned source stack is:

```text
JMdict      → vocabulary words, readings, and meanings
KANJIDIC2   → individual kanji metadata
KanjiVG     → stroke-order graphics
Claude API  → interactive Japanese tutoring
```

## Repository structure

```text
Omiyo/
├── frontend/       SvelteKit application
├── backend/        FastAPI application and database layer
├── context/        Planning and implementation documents
├── image-references/ Design references for the frontend handoff
├── docker-compose.yml
├── .env.example
└── README.md
```

The previous React/Vite starter project was removed because it only contained an early scaffold with basic pages and components. The project is now starting cleanly with the confirmed SvelteKit and FastAPI architecture.

## Current state

| Part | State |
|---|---|
| Sign-in | Clerk, on both the website and the API |
| Backend | Built and tested: categories, vocabulary, search, memory game, review activity, romaji |
| Frontend | Connected to the backend and Clerk. Designed pages are not built yet |
| AI chatbot, dictionary and stroke-order data | Planned, not started |

The next step is always at the top of the backend and frontend plans below.

## Run it

You need Docker Desktop. Everything else runs inside the containers.

First, make a file named `.env` in this folder with your two Clerk keys. They are in
the [Clerk dashboard](https://dashboard.clerk.com) under Omiyo > API keys. Git ignores
this file. Never commit or share it.

```text
PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

```bash
docker compose up --build -d                     # 1. start the website, API, PostgreSQL and Redis
docker compose exec backend pytest                   # 2. check that everything works
```

Then open:

- http://localhost:5173 for the website
- http://localhost:8000/docs to see and try every API route

In development the backend creates and updates its tables by itself when it starts
(`backend/app/database_updates.py`). A live site never does: there, run
`docker compose exec backend alembic upgrade head` after a backup.

### Everyday commands

```bash
docker compose up                # start and show the logs
docker compose logs -f backend       # follow the API logs
docker compose logs -f frontend  # follow the website logs
docker compose ps                # see what is running
docker compose down              # stop, and keep the database
docker compose exec backend python -m app.commands.check_entries   # list saved words that break the rules
```

Changes in `backend/` and `frontend/src/` load by themselves. Run
`docker compose up --build -d` again after changing `requirements.txt`, `package.json`,
a frontend settings file, a `Dockerfile` or `docker-compose.yml`.

Tests use their own temporary database, so your saved words are safe.

### Frontend tests and checks

These run on your computer and need Node 22.18 or newer. The browser tests use a pretend
backend and pretend sign-ins, so they need no Docker and no keys.

```bash
cd frontend
npm install
npm run check                    # find mistakes in types
npm run lint                     # check code style
npm run test:unit -- --run       # test the logic files
npm run test:e2e                 # test in a real browser
npm run types:backend            # update the data types after changing the backend
```

To run the website without Docker, copy `.env.example` to `.env` inside `frontend/`,
then run `npm run dev`.

### Settings

The development settings are in `docker-compose.yml`. [.env.example](.env.example)
lists every setting. In production, the API only starts with a live Clerk key
(`pk_live_`) and an `INTERNAL_API_KEY` of at least 32 random characters.

## Planning documents

- [Backend implementation plan](context/BACKEND_IMPLEMENTATION_PLAN.md)
- [Frontend implementation plan](context/FRONTEND_IMPLEMENTATION_PLAN.md)
- [Frontend design handoff for Claude Code](context/FRONTEND_DESIGN_HANDOFF.md)
- [Landing page design handoff](context/LANDING_PAGE_DESIGN_HANDOFF.md)
- [Memory game rules](context/MEMORY_GAME_FEATURE.md)
- [AI chatbot implementation plan](context/AI_CHATBOT_IMPLEMENTATION_PLAN.md)
