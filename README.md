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

The backend will eventually provide import commands such as:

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

## Backend focus

The backend will provide:

- Vocabulary entry CRUD
- Category management
- Search and filtering
- PostgreSQL persistence
- Review history
- Memory-game data
- Japanese text processing
- AI chatbot integration through Claude API
- Future authentication and synchronization

## Local development

Docker Compose is prepared for local PostgreSQL development:

```bash
docker compose up --build
```

The development Compose setup mounts `backend/` into the API container and runs Uvicorn with `--reload`. Python changes are therefore picked up automatically without rebuilding the image or manually restarting the API. PostgreSQL data is stored in a named Docker volume.

Rebuild is only needed when changing `requirements.txt`, `backend/Dockerfile`, or other image-level configuration. Database model changes still require an Alembic migration, and some environment changes may require recreating the containers.

Useful commands:

```bash
docker compose up --build       # first run or dependency/image changes
docker compose up               # normal development run
docker compose logs -f api      # follow FastAPI logs
docker compose ps               # view service status
docker compose down             # stop services; keeps database volume
```

The backend requires Python 3.12 or newer:

```bash
cd backend
python -m venv .venv

# Windows PowerShell
.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
uvicorn app.main:app --reload
```

Health endpoint:

```text
GET http://localhost:8000/api/v1/health
```

## Planning documents

- [Backend implementation plan](context/BACKEND_IMPLEMENTATION_PLAN.md)
- [Frontend design handoff for Claude Code](context/FRONTEND_DESIGN_HANDOFF.md)
- [Landing page design handoff](context/LANDING_PAGE_DESIGN_HANDOFF.md)
- [AI chatbot implementation plan](context/AI_CHATBOT_IMPLEMENTATION_PLAN.md)

## Current phase

The project is in Phase 0: foundation and preparation.

The next backend steps are:

1. Confirm Python installation.
2. Start the local PostgreSQL container.
3. Create the FastAPI configuration and database connection.
4. Add SQLAlchemy base configuration.
5. Create the first Alembic migration.
6. Implement the initial User, Category, and Entry models.
