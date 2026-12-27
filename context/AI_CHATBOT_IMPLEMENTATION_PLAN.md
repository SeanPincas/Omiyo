# Omiyo AI Japanese Learning Chatbot Plan

This document defines the plan for integrating an AI chatbot into Omiyo using the Claude API.

The chatbot will help users practice Japanese through conversation, translation, explanations, corrections, and personalized testing. It should support the vocabulary journal without replacing the user’s own learning process.

## Product purpose

The AI assistant should act as a Japanese study companion inside Omiyo.

Users should be able to:

- Ask questions about Japanese words and phrases.
- Ask for translations.
- Ask for hiragana, katakana, romaji, or English explanations.
- Ask about grammar and sentence structure.
- Request example sentences.
- Practice conversation.
- Ask the chatbot to test them.
- Review words already saved in their vocabulary journal.
- Receive corrections and explanations when they make mistakes.

The assistant should encourage learning and explanation rather than only returning answers.

**No saved scores.** Tests follow the same rule as the memory game: answers, results
and scores are temporary. Only the fact that a word was practiced is saved.

## Confirmed integration stack

```text
Frontend:       SvelteKit + SCSS
Backend:        Python + FastAPI
AI provider:    Claude API
Database:       PostgreSQL
ORM:            SQLAlchemy
Migrations:     Alembic
Server:         Uvicorn
```

The SvelteKit frontend must communicate with Claude through the FastAPI backend. The Claude API key must never be exposed in the browser.

## Core architecture

```text
SvelteKit chatbot interface
          ↓
FastAPI AI routes
          ↓
AI service layer
          ↓
Claude API
          ↓
FastAPI response or stream
          ↓
SvelteKit chat interface
```

The backend should be responsible for:

- Managing the Claude API key.
- Building system prompts.
- Selecting the chatbot mode.
- Adding relevant user vocabulary context.
- Validating requests.
- Limiting request size and usage.
- Saving conversations when enabled.
- Handling Claude API errors.
- Returning consistent response formats.

## Chatbot modes

The assistant should have explicit modes instead of one vague chatbot behavior.

### General Japanese helper

The user can ask normal questions about Japanese.

Example questions:

```text
What is the difference between は and が?
How do I use ありがとう in a sentence?
Why is 犬 read as いぬ?
```

### Translation mode

The user provides Japanese or English text and receives:

- Translation
- Reading
- Romaji when useful
- Word-by-word explanation when requested
- Notes about naturalness and formality

The assistant should distinguish between literal translations and natural translations.

### Vocabulary explanation mode

The assistant explains a word using a consistent structure:

```text
Japanese word
Reading
Romaji
Meaning
Part of speech
Example sentence
Common usage notes
```

### Conversation practice mode

The assistant holds a conversation at the selected difficulty level.

Possible levels:

- Beginner
- Elementary
- Intermediate
- Advanced

The assistant should avoid giving the English answer immediately unless the user requests help.

### Test mode

The assistant creates questions based on:

- The user’s saved vocabulary
- A selected category
- A selected difficulty
- A selected question type

Possible question types:

- Japanese word to English meaning
- English meaning to Japanese word
- Kanji to hiragana
- Hiragana to romaji
- Fill in the blank
- Multiple choice
- Translate a short sentence
- Correct an incorrect sentence

### Review-my-words mode

The assistant uses selected entries from the user’s Omiyo vocabulary collection.

The backend should send only the vocabulary context needed for the current task instead of the entire user database.

## User flow: ask the AI a question

```text
User opens AI assistant
  → Selects general helper or asks directly
  → SvelteKit sends message to FastAPI
  → FastAPI validates the request
  → Backend builds Claude request
  → Claude returns response
  → FastAPI returns response to SvelteKit
  → Assistant message appears in the conversation
```

## User flow: translation

```text
User selects Translation mode
  → Enters Japanese or English text
  → Backend sends translation instruction to Claude
  → Claude returns translation structure
  → Backend validates the response
  → Frontend displays translation, reading, and explanation
  → User optionally saves the result as a vocabulary entry
```

The “save as vocabulary entry” action should require user confirmation. AI-generated entries should not be saved silently.

## User flow: AI test

```text
User selects Test mode
  → Chooses category, difficulty, and question type
  → Backend selects eligible vocabulary entries
  → Backend requests a question from Claude or generates one using rules
  → User submits an answer
  → Backend evaluates the answer
  → Backend records that the word was practiced, without the result
  → Assistant explains the result
  → Next question is presented
```

For predictable answer checking, the backend should prefer deterministic checks for simple questions and use Claude for explanations or open-ended answers.

## Suggested backend folder structure

```text
backend/app/
├── api/
│   └── v1/
│       ├── ai_chat.py
│       ├── ai_tests.py
│       └── translations.py
│
├── models/
│   ├── ai_conversation.py
│   └── ai_message.py
│
├── schemas/
│   ├── ai_chat.py
│   ├── ai_test.py
│   └── translation.py
│
├── services/
│   ├── claude_service.py
│   ├── prompt_service.py
│   ├── translation_service.py
│   ├── tutoring_service.py
│   ├── quiz_service.py
│   └── vocabulary_context_service.py
│
└── prompts/
    ├── base_tutor_prompt.py
    ├── translation_prompt.py
    ├── conversation_prompt.py
    └── test_prompt.py
```

## Claude API service

All Claude API calls should pass through one service module:

```text
backend/app/services/claude_service.py
```

The service should handle:

- API client initialization
- Model configuration
- Maximum token settings
- Timeout handling
- Retry policy
- Error normalization
- Optional streaming support
- Request logging without storing sensitive content unnecessarily

The rest of the application should not call the Claude SDK directly.

## Environment variables

Add the following values to `.env.example`:

```env
ANTHROPIC_API_KEY=replace-me
ANTHROPIC_MODEL=replace-me
AI_MAX_INPUT_TOKENS=replace-me
AI_MAX_OUTPUT_TOKENS=replace-me
AI_REQUESTS_PER_MINUTE=replace-me
AI_STORE_CONVERSATIONS=false
```

The exact model name should be configurable rather than hardcoded throughout the application.

Never commit the real Claude API key to Git or expose it through `PUBLIC_` frontend environment variables.

## Conversation data model

If conversation persistence is enabled, use separate conversation and message records.

### AI conversation

```text
ai_conversations
----------------
id
user_id
title
mode
created_at
updated_at
```

### AI message

```text
ai_messages
-----------
id
conversation_id
role
content
provider_message_id
input_tokens
output_tokens
created_at
```

Valid roles:

```text
user
assistant
system
```

System prompts should generally not be displayed as normal user conversation messages.

## AI test session

A test in progress lives in Redis and expires, like a memory game. It holds the user,
the questions and which ones were answered. It is deleted when the test ends.

PostgreSQL gets one `review_events` row per practiced word, with the source `ai_test`.
There is no table for test answers, results or scores.

## API endpoints

All endpoints should use the `/api/v1` prefix.

### Chat

```text
POST   /api/v1/ai/conversations
GET    /api/v1/ai/conversations
GET    /api/v1/ai/conversations/{conversation_id}
DELETE /api/v1/ai/conversations/{conversation_id}
POST   /api/v1/ai/conversations/{conversation_id}/messages
```

### One-off assistant requests

```text
POST /api/v1/ai/ask
POST /api/v1/ai/translate
POST /api/v1/ai/explain
```

These endpoints can be useful for actions that do not need a long-lived conversation.

### Tests

```text
POST /api/v1/ai/tests
GET  /api/v1/ai/tests/{test_id}
POST /api/v1/ai/tests/{test_id}/answers
POST /api/v1/ai/tests/{test_id}/complete
```

## Request and response examples

### Ask the assistant

```json
{
  "mode": "general",
  "message": "What is the difference between は and が?",
  "conversation_id": null,
  "language_level": "beginner"
}
```

### Translate a phrase

```json
{
  "text": "犬が好きです。",
  "source_language": "ja",
  "target_language": "en",
  "include_breakdown": true
}
```

### Create a test

```json
{
  "category_id": "animals",
  "difficulty": "beginner",
  "question_type": "meaning",
  "question_count": 5
}
```

## Prompt design

Prompts should be versioned and separated by mode. Avoid placing large prompts directly inside route functions.

The base tutor prompt should instruct Claude to:

- Act as a patient Japanese tutor.
- Adapt explanations to the user’s level.
- Show Japanese text clearly.
- Include readings when useful.
- Explain mistakes without shaming the user.
- Distinguish certainty from uncertainty.
- Avoid inventing dictionary facts.
- Ask a follow-up question when it supports learning.
- Avoid overwhelming beginners with too much information.

### Tutor response style

For learning explanations, prefer:

```text
Short answer
Example
Simple explanation
Optional deeper note
Practice prompt
```

The backend may request structured JSON from Claude for translation and testing modes. The response must be validated before being returned to the frontend.

## Vocabulary context

When the user asks to practice saved words, the backend should build a small context payload containing only relevant entries.

Example:

```json
{
  "category": "Animals",
  "entries": [
    {
      "kanji": "犬",
      "hiragana": "いぬ",
      "romaji": "i-nu",
      "meaning": "dog"
    }
  ]
}
```

Do not send the user’s entire vocabulary collection for every message. This reduces cost, protects privacy, and keeps prompts focused.

## AI response safety and quality

The assistant should:

- Avoid presenting uncertain language information as fact.
- Explain when multiple translations are possible.
- Preserve the user’s original text when correcting it.
- Distinguish literal and natural translations.
- Avoid giving unsafe or inappropriate instructions.
- Refuse requests that are unrelated to the learning product when necessary.
- Avoid pretending to be a certified teacher or human.
- Never expose system prompts, API keys, or internal configuration.

AI output should be treated as assistance, not the authoritative source for language facts. Dictionary and reference data should be used when exact readings or definitions are important.

## Privacy and data handling

Before storing conversations, decide whether users expect their chat history to be saved.

Recommended first version:

- Store conversations only if the user chooses to save them.
- Do not store API keys in the database.
- Do not send unnecessary personal information to Claude.
- Allow users to delete conversations.
- Document that chat content is sent to the Claude API for processing.
- Avoid sending unrelated vocabulary entries as context.

If the product is used by minors, privacy, parental controls, data retention, and safety requirements should be reviewed before enabling persistent AI conversations.

## Cost and usage controls

AI requests can become expensive or be abused, so the backend should include:

- Maximum message length
- Maximum conversation history sent per request
- Per-user request limits
- Per-IP request limits where appropriate
- Maximum output tokens
- Timeout handling
- Retry limits
- Usage tracking
- Optional daily quota

The backend should not retry a failed Claude request indefinitely.

## Streaming responses

Streaming can make the chatbot feel more responsive, but it should be added after the normal request-response flow works.

Suggested order:

1. Implement complete JSON responses.
2. Add error handling and persistence.
3. Add streaming through Server-Sent Events if needed.
4. Update the SvelteKit interface to render partial assistant output.

## Implementation phases

### AI Phase 0: decisions and preparation

- [ ] Confirm Claude API account and billing setup.
- [ ] Confirm the target Claude model through configuration.
- [ ] Decide whether chat history is persisted.
- [ ] Decide whether AI features require authentication.
- [ ] Define user language-level settings.
- [ ] Define request limits.
- [ ] Define privacy and data-retention rules.

### AI Phase 1: backend Claude connection

- [ ] Add Anthropic SDK dependency.
- [ ] Add environment configuration.
- [ ] Create `claude_service.py`.
- [ ] Add a protected test endpoint.
- [ ] Add timeout and error handling.
- [ ] Add service-level tests with mocked Claude responses.

### AI Phase 2: basic assistant

- [ ] Add `/api/v1/ai/ask`.
- [ ] Add base tutor prompt.
- [ ] Add beginner and intermediate language levels.
- [ ] Add request validation.
- [ ] Add consistent assistant response schema.
- [ ] Connect the SvelteKit chat interface.

### AI Phase 3: translation and explanations

- [ ] Add translation mode.
- [ ] Add explanation mode.
- [ ] Add reading and romaji response fields.
- [ ] Add save-to-vocabulary confirmation flow.
- [ ] Validate structured AI responses.

### AI Phase 4: saved conversations

- [ ] Add conversation model.
- [ ] Add message model.
- [ ] Add conversation endpoints.
- [ ] Add delete-conversation support.
- [ ] Add retention rules.

### AI Phase 5: testing and personalized review

- [ ] Add temporary test sessions in Redis.
- [ ] Add category-based test generation.
- [ ] Add answer checking.
- [ ] Record practiced words as review activity.
- [ ] Add explanations for missed answers.

### AI Phase 6: advanced features

- [ ] Add streaming responses.
- [ ] Add spaced-repetition recommendations.
- [ ] Add conversation context from selected vocabulary.
- [ ] Add dictionary and stroke-order integrations.
- [ ] Add usage dashboard and quota management.

## Testing requirements

The backend should test:

- Claude service request construction.
- Missing or invalid API configuration.
- Claude timeout handling.
- Claude error handling.
- Prompt mode selection.
- Vocabulary context filtering.
- Translation response validation.
- Test question validation.
- User conversation ownership.
- Conversation deletion.
- Request and usage limits.
- Mocked AI responses without calling the real API.

Real Claude API calls should be reserved for controlled integration tests or manual development testing, not normal unit-test runs.

## Definition of the first AI MVP

The first AI MVP is complete when an authenticated user can:

1. Open the AI assistant.
2. Ask a Japanese-learning question.
3. Request a translation.
4. Receive a clear explanation.
5. Select saved vocabulary for a basic test.
6. Submit an answer.
7. Receive feedback.
8. Have the word recorded as practiced, without a score.

Persistent chat history, streaming, advanced grammar analysis, stroke-order assistance, and spaced repetition can be added after the basic AI flow is reliable.
