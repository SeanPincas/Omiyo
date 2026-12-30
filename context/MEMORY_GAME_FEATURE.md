# Omiyo Memory Game

> Karuta will replace this game. The new rules are in `GAMES_DESIGN.md`. This file describes what the code does now.

## Purpose

The memory game helps users revisit their own vocabulary in a calm,
non-competitive way. It supports category practice and General practice across
all categories.

## Supported modes

- `meaning`: Japanese word to English meaning
- `reading`: Kanji to hiragana
- `romaji`: Kana to romaji
- `category`: Japanese word to category

## Source of truth

```text
PostgreSQL = permanent users, vocabulary, categories, and review activity
Redis      = temporary active game session
SvelteKit  = display and interaction state only
```

The frontend never owns the expected answers or rating calculation.

## Session flow

1. `POST /api/v1/games/sessions` reads eligible vocabulary from PostgreSQL.
2. The backend creates a cryptographically random session ID.
3. Redis stores the user ID, cards, expected answers, answer state, and a
   30-minute expiry.
4. The response contains only public prompts and the opaque session ID.
5. `POST /api/v1/games/sessions/{session_id}/answers` checks answers in Redis.
6. The answer response returns only progress counts, not correctness or the
   expected answer.
7. Completion requires every card to be answered.
8. The backend calculates a temporary `E`–`S` rating, returns words to review,
   records lightweight review events, and deletes the Redis session.

## Which answers count

The rules are in `backend/app/services/game_answer_service.py`.

- Capitals, extra spaces and full-width letters never matter.
- **Meaning:** any one meaning from a list split by `,` `;` or `/` is enough. A
  leading `a`, `an`, `the` or `to` is ignored. `hound` is correct for `a dog, hound`.
- **Reading, romaji and category:** must match exactly.

## Security rules

- Sessions are bound to the authenticated user.
- Session IDs are random and expire automatically.
- Expected answers never appear in the API response.
- The client cannot edit answer state or rating data.
- Expired, missing, cross-user, completed, or replayed sessions are rejected.
- Ratings are not stored in PostgreSQL.
- Review history stores only that entries were practiced, not performance.

## API contract

```text
POST /api/v1/games/sessions
POST /api/v1/games/sessions/{session_id}/answers
POST /api/v1/games/sessions/{session_id}/complete
```

The answer endpoint intentionally does not reveal whether an individual answer
was correct. The completion response provides the temporary rating and words
that need another look.

## Limits and future work

- Sessions expire after 30 minutes.
- The selected question count is limited to 1–20.
- Redis is required for game integrity; the game does not fall back to a
  client-controlled or signed client-visible answer payload.
- Tests cover a full game, answer privacy, ratings, cross-user access, early
  completion and replay. Expiry after 30 minutes is not tested yet.
