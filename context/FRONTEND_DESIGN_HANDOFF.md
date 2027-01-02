# Omiyo Frontend Design Handoff

## Handoff purpose

This document is the frontend design and implementation handoff for Claude
Code. It describes the visual direction, typography, icon system, screens,
components, and product constraints for the SvelteKit frontend.

## Product direction

Omiyo is a calm Japanese vocabulary journal. Users record vocabulary they have
learned and revisit it through search, categories, review history, and a
non-competitive memory game.

Omiyo is not a course platform or a Duolingo-style progression system. The
frontend should feel like a focused vocabulary workspace rather than a noisy
game dashboard.

## Visual direction

Use a modern Japanese-inspired interface based on:

- Warm dirty-white, aged linen, or old fabric canvas
- Very light grayish old-white background for the lower half and secondary sections
- Black and faded charcoal ink tones
- Muted gray borders and secondary text
- Red sun accent for primary actions and selected states
- Generous whitespace and calm spacing
- Subtle brush-stroke details used sparingly

### Background direction

Use a quiet two-tone background rather than a single pure white surface:

```css
:root {
  --color-old-white: #f3f0e8;
  --color-old-white-gray: #e8e8e3;
  --color-ink: #242321;
  --color-faded-ink: #66635d;
  --color-sun-red: #b83232;
}
```

The warm old-white should be the primary page canvas. The very light grayish
old-white can begin around the lower half of a dashboard or be used for
secondary content sections, review areas, footers, and quiet empty states.
The transition should be soft and spacious, not a sharp decorative split.

Avoid pure white backgrounds except for small readable surfaces such as form
fields, dialogs, or focused vocabulary panels.

The previous notebook-card visual direction is removed. Use normal website
layouts, panels, tables, forms, lists, and vocabulary detail views.

Avoid excessive decoration, random kanji, stereotypical Japanese imagery, or
heavy use of torii gates, samurai, geisha, and similar symbols.

## Typography

Chosen by Sean on 2026-12-27, replacing Plus Jakarta Sans, Noto Sans JP and
Shippori Mincho. Use separate font families for English and Japanese text:

```css
:root {
  --font-english: "Literata Variable", serif;
  --font-japanese: "IBM Plex Sans JP", sans-serif;
}
```

Usage rules:

- `Literata`: all English text. It gives Omiyo the feel of an old book.
- `IBM Plex Sans JP`: all Japanese text, small and large. Its plain shapes are
  easier to see and learn from than decorated ones.

Do not add a decorative font for large kanji. Text sizes are in
`frontend/src/lib/styles/text.scss`.

## Icon system

**Final. Chosen by Sean on 2026-12-27: animated Lucide icons.** He picked
https://lucide-animated.com, which works only with React. Omiyo uses its Svelte version,
`@jis3r/icons` (moving icons, MIT license).

- Show every icon with `components/ui/Icon.svelte`. Never import one directly in a page.
- `components/ui/appIcons.ts` is the full list of which icon means what. One meaning, one
  icon.
- Size 20px, line thickness 1.75.
- An icon plays once when its button or link is pointed at, tapped or reached with the
  keyboard. It never loops, and stays still when the device asks for less motion.
- Every icon moves (Sean, 2026-12-31). If the set lacks one, add Lucide's drawing to
  `components/ui/movingIcons.ts` and give each part a move. The menu icon is one of these.
- Google, Facebook and X logos come from Clerk.

Try them here: https://claude.ai/artifact/5GvtPTVdQVnJzBaFwukyE4

Use custom SVG only for Omiyo identity elements such as an ink stroke, ink
drop, enso-like circle, or red sun mark. Decorative SVGs must not replace
important labels or accessible controls.

## Core screens

### Landing page and Home page

These are two different pages:

| | Landing page | Home page |
|---|---|---|
| Who sees it | Visitors | Signed-in users |
| Purpose | Explain Omiyo and lead to sign-up | Use Omiyo |
| Content | Sample words only | The user's own words, and the way into every feature |
| Design | Design A, chosen 2026-12-26. See [LANDING_PAGE_DESIGN_HANDOFF.md](./LANDING_PAGE_DESIGN_HANDOFF.md) | See [FRONTEND_IMPLEMENTATION_PLAN.md](./FRONTEND_IMPLEMENTATION_PLAN.md), Phase 5. The Words page: [WORDS_PAGE_DESIGN.md](./WORDS_PAGE_DESIGN.md) |

### Authentication

- Login
- Registration
- Logout state
- Current-user session handling

### Vocabulary workspace

- Dashboard overview
- Vocabulary list
- Search and filters
- Entry creation form
- Entry edit form
- Entry detail view
- Delete confirmation
- Empty states for new users

### Categories

- Category list
- Category creation and editing
- Category filtering
- General option for all categories

### Review activity

- Recently reviewed entries
- Review history list
- Lightweight activity statistics
- Category activity summaries

Do not show competitive rankings, permanent grades, failure counts, or speed
metrics.

### Memory game

- Game setup: category or General, mode, and question count
- Active prompt view
- Calm progress indicator, not a competitive score display
- Completion summary with temporary `E`–`S` rating
- Words that need another look

The frontend receives only public prompts and an opaque `session_id`. It must
not expect answer keys or individual correctness values from the answer API.

## Frontend API expectations

The frontend communicates only with FastAPI. PostgreSQL is never accessed from
the browser.

Memory-game flow:

```text
POST /api/v1/games/sessions
POST /api/v1/games/sessions/{session_id}/answers
POST /api/v1/games/sessions/{session_id}/complete
```

Answer responses provide progress counts only. The completion response provides
the temporary rating and review words.

## Component guidance

Build reusable components rather than page-specific duplicated markup:

- `AppShell`
- `TopNavigation`
- `Sidebar`
- `PageHeader`
- `SearchBar`
- `FilterBar`
- `CategorySelect`
- `VocabularyTable`
- `VocabularyRow`
- `VocabularyForm`
- `JapaneseText`
- `ReadingDisplay`
- `EmptyState`
- `LoadingState`
- `ErrorState`
- `ConfirmDialog`
- `GameSetup`
- `GamePrompt`
- `GameSummary`
- `RatingBadge`

Japanese text should be rendered through reusable typography classes or a
`JapaneseText` component so font behavior stays consistent.

## Accessibility and interaction rules

- Every icon-only button needs an accessible label.
- Do not communicate meaning through color alone.
- Maintain visible keyboard focus states.
- Use semantic headings and landmarks.
- Keep form errors adjacent to their fields.
- Use Japanese text with appropriate `lang="ja"` markup.
- Ensure red accent text maintains readable contrast.
- Respect reduced-motion preferences.
- Make mobile vocabulary entry and game flows usable with one hand.

## Styling rules

- Use SCSS variables and shared tokens for colors, spacing, radius, shadows,
  typography, and breakpoints.
- Prefer restrained borders and soft shadows over heavy card effects.
- Use red primarily for main actions, active navigation, selected states, and
  small identity accents.
- Use charcoal rather than pure black for most body text.
- Keep Japanese characters visually prominent without making English labels
  feel secondary or cramped.

## Non-goals

- No notebook-card interface
- No full language course curriculum
- No leaderboard
- No competitive score history
- No permanent game ratings
- No frontend-owned database logic
- No client-side Claude API key

## Handoff completion checklist

- [ ] Load the two approved font families.
- [x] Install the animated Lucide icons.
- [ ] Create shared SCSS design tokens.
- [ ] Build the app shell and navigation.
- [ ] Build authentication screens.
- [ ] Build vocabulary and category screens.
- [ ] Build review history screens.
- [ ] Build the Redis-backed memory-game flow.
- [ ] Test responsive layouts.
- [ ] Test keyboard navigation and screen-reader labels.
