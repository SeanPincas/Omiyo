# Omiyo Frontend Implementation Plan

The path to follow when building the SvelteKit frontend. Rules first, then
phases in build order. Each phase has steps, and each step has a check.

```text
Status:        Approved by Sean on 2026-12-26. Phases 0 to 2 are built
Next:          Phase 4, Step 5: Sean checks the landing page, then approves the sign-up popup mockup. Phase 3, Steps 6 to 8 are paused by Sean and still to do. Sean also still has to try the Clerk sign-in
Last updated:  2026-12-27
```

**No frontend code before Phase 0 is finished.**

## 1. Goal

Visitors understand Omiyo and sign up. Signed-in users can save, find, organize
and gently review their own Japanese words, on phone and desktop.

**Not in the first version:** AI chatbot, stroke order, pages about single kanji, dark
mode, offline use, leaderboards, saved scores.

**Added by Sean on 2026-12-27:** a small dictionary, so a typed sound can offer its kanji.
It is Phase 10 of the backend plan and comes before Phase 6 here. Also streaks, stats and
user preferences. See Phase 5.

## 2. Read these first

| Document | Use it for |
|---|---|
| [FRONTEND_DESIGN_HANDOFF.md](./FRONTEND_DESIGN_HANDOFF.md) | Colors, fonts, icons, screens |
| [LANDING_PAGE_DESIGN_HANDOFF.md](./LANDING_PAGE_DESIGN_HANDOFF.md) | Landing page, design A |
| [MEMORY_GAME_FEATURE.md](./MEMORY_GAME_FEATURE.md) | Game rules |
| [BACKEND_IMPLEMENTATION_PLAN.md](./BACKEND_IMPLEMENTATION_PLAN.md) | API, and the Phase 9 fixes that come first |

## 3. Stack

Versions checked on 2026-12-26. Check again when setting up.

| Part | Choice | Why |
|---|---|---|
| Framework | SvelteKit 3 with Svelte 5 | Already chosen. Current major versions |
| Language | TypeScript | Catches mistakes in API data early |
| Styling | SCSS with `sass-embedded` | Already chosen |
| Icons | `@jis3r/icons`, with `@lucide/svelte` for missing ones | Animated Lucide icons, made for Svelte 5 |
| Fonts | Fontsource packages, served by our own site | No request to Google when a page opens |
| Unit tests | Vitest | Fast tests for logic files |
| Browser tests | Playwright with axe | Tests real flows and accessibility |
| Hosting build | `@sveltejs/adapter-node` | Runs in Docker beside the backend |

Needs Node 22.17 or newer.

**SvelteKit 3 differs from most tutorials and older AI answers:**

- Settings live in `vite.config.ts`. There is no `svelte.config.js`.
- Import from `#lib/...`, not `$lib/...`, and include the file extension.
- Use `$app/state` and `$app/env`. `$app/stores` and `$app/environment` are gone.
- Remote functions are still experimental, so do not use them. Use `load`
  functions and form actions.

## 4. Rules

1. **Gold reference.** Colors, text, buttons and fields have one shared version in
   `src/lib/styles/` and `src/lib/components/ui/`. Pages use them and never write
   their own.
2. **Logic is split from the screen.** Calculations, checks, filtering and API
   calls go in their own `.ts` file beside the feature.
3. **The browser never talks to FastAPI directly.** The SvelteKit server does, so
   the sign-in token stays out of page scripts.
4. **The backend decides.** The frontend checks forms to help the user, but the
   backend's answer is final.
5. **Every screen has its states:** loading, empty, error, long text, and
   keyboard focus.
6. **Phone first, then every screen.** Phone (320 to 767px), tablet (768 to 1023),
   small laptop (1024 to 1399), large screen (1400 and up). Check 375, 768, 1024,
   1440 and 1920px. Sizes are in `styles/screens.scss`.
7. **Calm.** No scores saved, no speed, no pressure in the wording. Few words at a time.
   Streaks are shown in the stats card only.
8. **Mockup before real UI.** A new screen needs an approved mockup, unless it is
   built only from approved parts.
9. **The real page must match its mockup.** Before a page is called done, open it on
   Sean's own localhost and compare it with the mockup on phone, tablet, laptop and large
   screen, using the window's height as well as its width. Passing tests are not enough.
10. **Kana always has its English sound.** Hiragana and katakana are never shown alone. The
   sound goes below each character, or after the word. Also in notes the user typed.

## 5. Pages

| Address | Page | Who |
|---|---|---|
| `/` | Landing page | Everyone. Signed-in users go to `/home` |
| `/signin` | Log in and register, as two tabs. `Start with this word` opens the same form as a popup | Visitors |
| `/privacy`, `/terms`, `/data-sources` | Legal and credits | Everyone |
| `/home` | Home page, including the add-word form | Signed in |
| `/words` | Word list, search, filters | Signed in |
| `/words/[id]`, `/words/[id]/edit` | One word, edit it | Signed in |
| `/categories` | Categories | Signed in |
| `/practice` | Memory game | Signed in |
| `/activity` | Review activity | Signed in |
| `/settings` | User preferences | Signed in |

## 6. Folder structure

```text
frontend/src/
├── hooks.server.ts          Reads the sign-in cookie, protects pages
├── lib/
│   ├── styles/              GOLD REFERENCE: tokens, text, buttons, fields
│   │   └── README.md        Which file owns what, and how to use it
│   ├── components/
│   │   ├── ui/              Button, TextField, Select, Dialog, JapaneseText
│   │   └── layout/          Header, navigation, page frame, footer
│   ├── features/            One folder per feature: screen parts and logic
│   │   ├── landing/
│   │   ├── auth/
│   │   ├── home/
│   │   ├── words/           Example: WordForm.svelte + wordForm.ts
│   │   ├── categories/
│   │   ├── practice/
│   │   └── activity/
│   ├── server/api/          The only place that calls FastAPI
│   └── assets/              Artwork and logo
└── routes/
    ├── (public)/            Landing, sign in, sign up, legal
    └── (app)/               Everything for signed-in users
```

## 7. How data moves

```text
Browser → SvelteKit server → FastAPI → PostgreSQL / Redis
            keeps the token in an httpOnly cookie
```

- `hooks.server.ts` reads the cookie, asks the backend who the user is, and sends
  visitors away from signed-in pages.
- Protect by default: every page in `(app)` needs a user. Check on the server,
  not only by hiding buttons.
- If the backend says the sign-in ended, clear the cookie and go to `/signin` with
  a kind message. Return to the same page after signing in.

### Sign-in with Clerk

- Clerk keeps the sign-in, its cookie and the passwords. Omiyo stores none of them.
- The SvelteKit server asks Clerk for the user's short-lived token and sends it to
  FastAPI as `Authorization: Bearer <token>`.
- FastAPI checks the token with Clerk's public key: signature, expiry, and that it was
  made for our site (`azp`).
- The first time someone arrives, FastAPI creates their Omiyo user and the sixteen starting
  categories. Words stay in our own PostgreSQL.
- `CLERK_SECRET_KEY` stays on the SvelteKit server. It never reaches the browser or Git.

### Headers the SvelteKit server sends to the backend

| Header | Value | When |
|---|---|---|
| `Authorization` | `Bearer <token>` | Signed in |
| `X-Internal-Key` | The `INTERNAL_API_KEY` setting | Always |
| `X-Visitor-Address` | The visitor's address, from `event.getClientAddress()` | Always |

The backend ignores the address without the right key. The key stays in
`lib/server/` and is never a public setting. If the live site runs behind a proxy,
set adapter-node's `ADDRESS_HEADER`, or every visitor will look like the proxy.

### Errors from the backend

Every error has the same shape. `details` appears only when single fields are wrong:

```json
{"error": {"code": "VALIDATION_ERROR", "message": "The request contains invalid data.",
  "details": [{"field": "kanji", "message": "This field needs kanji."}]}}
```

| Status | `code` | Show |
|---|---|---|
| 401 | `UNAUTHORIZED` | Login page |
| 404 | `NOT_FOUND` | Not found page |
| 409 | `CONFLICT` | The message: category still has words |
| 422 | `VALIDATION_ERROR` | Each message beside its field, or the main message |
| 429 | `TOO_MANY_REQUESTS` | Ask to wait. `Retry-After` gives the seconds |
| 500 | `INTERNAL_SERVER_ERROR` | A calm "something went wrong" |

## 8. Decisions

F1 to F4 were decided by Sean on 2026-12-26, and F6 to F11 on 2026-12-27.

| | Question | Answer |
|---|---|---|
| F1 | TypeScript or JavaScript? | TypeScript |
| F2 | Is the Home page address `/home`? | Yes |
| F3 | Keep the word typed on the landing page after sign-up? | Yes, for new accounts and for people who log in. See the flow below |
| F4 | Where is a word added? | Inside the Home page. No separate page |
| F6 | Our own sign-in or Clerk? | Clerk |
| F7 | Clerk's ready-made form, or our own? | Clerk's form in Omiyo's colors and fonts, inside our popup |
| F8 | What happens to accounts made before Clerk? | Start fresh. They are test accounts |
| F9 | Which fonts? | Literata for English, IBM Plex Sans JP for all Japanese, because plain characters are easier to see and learn |
| F10 | Which icon library? | Animated Lucide icons, in their Svelte version. Final |
| F11 | Which button styles? | Waves for main, secondary and picking a word. Enso and red sun for all other choices. Old paper label for icon, delete and quiet buttons, and for the hover, not ready and saving looks |
| F12 | Field style, and how a Japanese word is typed | Writing practice paper for all fields. The user types the sound in one box, picks the kanji from a list, and it goes in a second box. Sounds show under the squares as kana, romaji or both. Words come from JMdict |
| F5 | What does the Home page show first? | Adding a word, as the big box in the center. See Phase 5 |

**From the landing page word to the first saved word (F3):**

1. The visitor types a word in the lake, such as やま, and sees its romaji.
2. They press `Start with this word`. The popup opens. It does not open while
   they are still typing.
3. They create an account or log in, inside the popup.
4. They arrive on `/home` with やま already in the add-word form.
5. They add the meaning and save. Nothing is saved before that.

Closing the popup returns to the lake with the word still there.

## 9. Build order

| Phase | What | Needs |
|---|---|---|
| 0 | Ready to start | |
| 1 | Project setup | 0 |
| 2 | Backend connection and sign-in | 1 |
| 3 | Gold reference | 1 |
| 4 | Landing page and sign-in screens | 2, 3 |
| 5 | App frame and Home page | 2, 3, approved mockups |
| 6 | Words | 5 |
| 7 | Categories | 5 |
| 8 | Memory game | 6 |
| 9 | Review activity | 6 |
| 10 | Polish | 4 to 9 |
| 11 | Full test and debug | 10 |

Work on one phase at a time. Tick a step only after its check passes. New ideas go
to "Later", not into the current phase.

## Phase 0: Ready to start

- [x] Step 1: Backend Phase 9 is finished. 2026-12-26.
      Check: its tests pass. Sean tests by hand later, as the screens are built.
- [x] Step 2: Decisions F1 to F4 are approved. 2026-12-26.
      Check: section 8 says so.
- [x] Step 3: Design A's final artwork is saved in `image-references/landing-page-artwork/`.
      2026-12-26.
      Check: valley, lake, ripples, boat, ridge, sun and grey stains open.

Mockups are not part of this phase. The early Home page and sign-up popup mockups
are parked on their canvases until the phase that needs them.

Done when: Steps 1 to 3 are ticked.

## Phase 1: Project setup

Goal: an empty app that runs, tests and builds.

- [x] Step 1: Create the SvelteKit app in `frontend/` with TypeScript.
      Check: `npm run dev` opens a page.
- [x] Step 2: Add SCSS, fonts, icons, formatting and linting.
      Check: a test page shows all three fonts and one icon.
- [x] Step 3: Add the folder structure from section 6.
      Check: `npm run check` has no errors.
- [x] Step 4: Add Vitest and Playwright with one small test each.
      Check: both pass.
- [x] Step 5: Add an example settings file with the backend address. Real values
      stay out of Git.
      Check: the app stops with a clear message when the address is missing.
- [x] Step 6: Add the frontend to Docker Compose as `omiyo-frontend`.
      Check: one command starts everything, and the terminal shows
      `Omiyo frontend: http://localhost:5173`.

Done when: a fresh copy runs by following the README.

**Built on 2026-12-26.** Waiting for Sean to open it in his own Docker.

- `/` shows a temporary setup check. The landing page replaces it in Phase 4.
- The browser tab still shows the Svelte icon until Omiyo has its own.
- Docker was tested with a stand-in image, because the official Node image could not
  be downloaded there. The browser test ran in a slightly older Chromium.

## Phase 2: Backend connection and sign-in

Goal: real data arrives safely, even on plain pages.
**Changed to use Clerk. Approved by Sean on 2026-12-27.**

### Clerk

- [ ] Step 1: Clerk app and keys.
      Check: the app exists, and both keys are in the `.env` file. Git ignores it.
- [x] Step 2: The backend accepts Clerk sign-ins. Add the Clerk ID to users, check
      the token, and create the user and categories on the first visit.
      Check: a made-up, expired or foreign token gets `401`. Two users stay separate.
- [x] Step 3: Remove our own register, login, logout, passwords and login limits from
      the backend.
      Check: all remaining tests pass, and no password code is left.
- [ ] Step 4: Add Clerk to SvelteKit, with plain sign-in and sign-up pages.
      Check: signing up with email, Google, Facebook and X all work.

### Backend connection

- [x] Step 5: One API client in `lib/server/api/` that adds the token, sets a time
      limit and reads the shared error shape.
      Check: tests cover success, `401`, `422`, `429`, `500` and no connection.
- [x] Step 6: Types for users, words, categories, games and activity.
      Check: they match the backend's API description.
- [x] Step 7: Protect every `(app)` page, and handle an ended sign-in.
      Check: a visitor who opens `/words` goes to `/signin`, then back to `/words`.
- [x] Step 8: Send the visitor's address and the internal key to the backend, as
      section 7 describes.
      Check: a made-up address is ignored.

Done when: a plain page lists the starting categories of a new account.

**Built on 2026-12-27.** Steps 1 and 4 stay open until Sean pastes the keys and signs up
with email, Google, Facebook and X.

- Our database keeps only the Clerk ID of each user. Names, emails and passwords stay
  in Clerk.
- Accounts made before Clerk cannot sign in. Their words are still in the database.
- `/signin`, `/home` and `/words` are plain for now.
- Sign-up offers email, Google, Facebook and X. While testing, Clerk lends its own
  keys for the last three. **Before launch, each needs its own app and keys.**
- Tests use pretend Clerk sign-ins. The real Clerk form could not be tested without keys.

## Phase 3: Gold reference

Goal: one approved version of every basic part, before any real page.
Source: design A and FRONTEND_DESIGN_HANDOFF.

**Started on 2026-12-27.** Steps 1 to 5 are built. See them at
`/gold-reference`, a page the live site hides. The colors come from the landing
page. Sean chose the fonts (F9) from five mockups, and his mix is on the same canvas:
https://claude.ai/artifact/Woz7xHqu41MA3Ex3Fwnwnd

- [x] Step 1: Tokens for color, spacing, radius, shadow, page width and screen
      sizes.
      Check: no color or size is typed anywhere else.
- [x] Step 2: Text styles for English, Japanese and large display Japanese.
      Check: long and short Japanese both look right.
- [x] Step 3: Buttons: main, secondary, quiet, delete, icon and choices. What each one
      means is in `styles/README.md`.
      Check: hover, focus, not ready and saving are visible, and buttons keep their size.
      Chosen by Sean on 2026-12-27 (F11). Mockup, board "Final buttons":
      https://claude.ai/artifact/Pt7AotxxtmXGdQzhNqtn1S
- [x] Step 4: Icon library. Animated Lucide icons (F10), shown with `Icon.svelte`.
      Check: each icon plays once with its button, and stays still when less motion is
      wanted.
- [x] Step 5: Fields: text, long text, search, dropdown, switch, and the word field. Include
      label, hint and error.
      Check: text, dropdown and search share one height, and all work with a keyboard.
      Chosen by Sean on 2026-12-27 (F12). Mockups, boards 4 and 4c:
      https://claude.ai/artifact/PRd2671c3umKtCMNZhFaz4
      The word field uses sample words until backend Phase 10 is built. The user's choice of
      sounds under the squares is saved once Settings exist.
- [ ] Step 6: Shared parts: Japanese text, dialog, message, empty state, loading.
      Check: a dialog closes with Escape and returns focus.
- [ ] Step 7: Backgrounds: washi white, grey ink stain, waves, ink black.
      Built early for the landing page, in `styles/backgrounds.scss`. Still to do: show
      them on `/gold-reference`.
      Check: they match design A on phone and desktop.
- [ ] Step 8: One page, for developers only, that shows every part together, and
      the short guide in `styles/README.md`.
      Check: **Sean approves this page before Phase 4.**

Done when: the page is approved. It becomes the example to compare with.

## Phase 4: Landing page and sign-in screens

Goal: a visitor understands Omiyo and creates an account.
Source: LANDING_PAGE_DESIGN_HANDOFF

**Started on 2026-12-27.** Steps 1 to 4 are built, with the final fonts, buttons and fields.
Sean approved the hero's design, layout and sizes on 2026-12-27. Do not change them.

**Front hill, from Sean's sketch (2026-12-27):** two half mountains cross near the left, with a
small mountain and its trees behind them. The lake mirrors them. Phones have their own valley and
lake pictures, with the crossing moved into view.

**Logo (2026-12-27):** Sean chose number 5: 覚 (remember) in white, in the center of the red sun, with
two ink peaks close together behind it. The dot of the i in "Omiyo" is red. Guide and files:
`frontend/src/lib/assets/logo/`. It is on every page, the browser tab and `static/share.jpg`. Omiyo is
a portfolio project that earns no money (Sean, 2026-12-27). Worth asking someone fluent about 覚.

**Footer, from Sean (2026-12-27):** one super slim row: logo, year, and links to his Facebook, GitHub,
email and portfolio (`components/layout/socialLinks.ts`). No account links. In Step 8, Privacy, Terms
and Data sources must fit in this row.

**Scrollbar (2026-12-27):** Sean chose his own idea over the five mockups: a rounded black bar that
leaves calligraphy ink while scrolling, which dries fast. It is on every page, on computers only.
Code: `frontend/src/lib/components/layout/brushScrollbar/`. Length and drying time: `inkTrail.ts`.
It has no background strip. Over ink black it turns red: `.background-ink`, or a picture with
`data-ink-from` (the share of its height where black ground starts). At the end of a page longer than
two windows it winds up into the "Back to top" ball: hold to scroll up, tap to go all the way. Sean drew the
movement: the lower end curls in first, clockwise. The ball is small, icon only, in the lower right corner.

**Section sizes, from Sean (2026-12-27):** every section below the lake fills the window under the
navbar, up to 920px, on any screen. One with more to show grows taller.
"How Omiyo works" and the kana and kanji section stay short, because they have little to show. Content is 1040 to 1360px
wide on desktop. Sean checks on a 1536 by 695 window (a 1920 by 1080 laptop at 125%).

**Birds, ripples and letters, from Sean (2026-12-27):** the hero birds flap 2 to 4 times, glide, and circle in a small
area by the sun (`landing/birds/`). Ripples roll down slowly. In the word box, an English letter takes
one thin column, half a square (`practice-letters.woff2`). The box always keeps its squares: a long
word scrolls sideways with its squares and sounds, and follows the text cursor.

**Word example, chosen by Sean (2026-12-27):** the hanging scroll. Every sound stands beside or right under
its characters, written like `i - nu`. The order beside the scroll: meaning, hiragana, sentence,
category with its icon. Above the line is centered, below it starts at the left. Code: `landing/EntryScroll.svelte` and `SoundedText.svelte`.

**Category icons, from Sean (2026-12-27):** users can add a category name and an icon. The backend already
saves `icon`. Its value is a name from `components/ui/categoryIcons.ts`.

**Sign-in page and popup, from Sean (2026-12-27):** one card for both, on a hanging scroll:
`features/auth/SignInCard.svelte`. On the page, logging in shows the valley and creating an account
glides down to the lake. On the landing page only `Start with this word` opens the popup, so the typed word
is kept. All other sign-in and sign-up buttons go to `/signin`.
The address is the same for both tabs, from Sean. `?register` opens the register tab and then leaves the
address. A cookie brings a refresh back to that tab (`auth/registerCookie.ts`). Signed-in users may
see the landing page: their picture and name take the place of "Sign in", and "Log in" is gone. Clerk's form
wears our classes: `clerkLook.ts` and `styles/clerk.scss`.

**How Omiyo works, changed by Sean (2026-12-28):** B, but with three black lily pads and no stones. No boat.
Code: `landing/LilyPad.svelte` and `landing/HowItWorks.svelte`. The writing changes one pad at a time and is
not linked: 12 words, the ready-made categories, and 12 other meanings (`landing/stepWords.ts`,
`landing/sampleEntries.ts`, `landing/stepShow.svelte.ts`).
Behind them, chosen by Sean (2026-12-29): one background, `landing/ToriiScene.svelte`, after his photo of
the torii at Miyajima. Torii right, two stone lanterns left, pine branch upper left, cranes, low mountains,
and a lake that fills the section. The section sets `--horizon`, where the lake starts. The parts are
separate pictures in `artwork/torii/`, so every screen has its own arrangement.
The nearest pad is the largest and the farthest the smallest (`--near` in `HowItWorks.svelte`).
Every reflection, the boat's too, has one ripple: `landing/Reflection.svelte` and `landing/ripple.ts`. Its sizes
come from the boat's width (`--boat`). Both lakes have the same moving light: `landing/Glints.svelte`.
The cranes fly like the hero's birds (`birds/crane.ts`, `cranesOverTheLake` in `birds/flock.ts`).
The branch sways, and tiny leaves fall from it and fade over the lake (`leaves/`). Words on a painting have
a soft shadow in the lily pads' black: `.on-painting` in `styles/text.scss`.
The paper lantern moved to the Practice block on Home: `home/PaperLantern.svelte`.

**Japanese colors, design standard from Sean (2026-12-29):** kanji black, kana red, English sound and
meaning black, on every page. On dark backgrounds: cream, pale red, cream. Details: `styles/README.md`, Text.
The category list on the landing page shows only kanji and kana, no English sound.

**Typed word, from Sean (2026-12-29):** the word a visitor types appears as the first button, before the
four sample words, whether Omiyo knows it or not (`ownWord` in `landing/firstWord.ts`). The buttons stay in
one row, so nothing under them moves. Phones swipe the row.

**Sign-in page changes, from Sean (2026-12-27):** the tab is called Register. Changing tabs rolls the
scroll up and down again (`HangingScroll` has `rolled`). The name and a subtitle stand beside the scroll
from 1024px (`auth/SignInWords.svelte`). Both forms have the same height, so the scroll stays in place.

**Hanging scroll, chosen by Sean (2026-12-27):** design C, Omiyo landscape. The characters stay in the
simple font, and both rods have the same turned ends. `HangingScroll.svelte` holds the whole look, so
the word example and the sign-in card share it. Only the word example has the mountains on its paper.

**Mountains at the end of the page, from Sean (2026-12-27):** larger, close under the words, and with
flowing ink like the hero. Six mountains move; the trees and black ground stand still. Same code as the
hero: `ending` in `landing/movingInk/mountains.ts`. The section and the footer fit one window together.

**Moving mountains (2026-12-27):** Sean rejected the three mist mockups, because pale mist floated
in front of the mountains. The ink itself moves instead: each of the six mountains is its own layer,
and its black edge and fading ink flow along its own curve. The lake mirrors it live.

- Code: `frontend/src/lib/features/landing/movingInk/`. Each mountain's darkness, fade and wind
  speed are in `mountains.ts`.
- The still pictures in `artwork/` are the first moment of the moving one. They show first, and stay
  when someone prefers less motion or the device is slow. Changing `mountains.ts` or `shader.ts`
  a lot means making them again.

The wave buttons have a moving light (a liquid mask reveal), chosen by Sean on
2026-12-27: design C, three streaks, each a third of the button's height, and dim.
Board "11. Liquid light": https://claude.ai/artifact/Pt7AotxxtmXGdQzhNqtn1S

- [x] Step 1: Header, phone menu and footer.
      Check: every link works with a keyboard.
- [x] Step 2: Valley and lake, with ripples and boat.
      Check: they match the mockup, and stop with reduced motion.
- [x] Step 3: Word box. The kana to romaji logic goes in its own file.
      Check: it passes the shared word list in
      `backend/app/tests/data/romaji_words.json`.
- [x] Step 4: Word example, how it works, categories, review, kana and kanji, final
      sign-up.
      Check: section order, wording and backgrounds match the handoff.
- [ ] Step 5: Clerk sign-in and sign-up, used by both the popup and the
      `/signin` page. Built on 2026-12-27, straight into the project as Sean asked.
      Left: Sean tries a real sign-up with email, Google, Facebook and X.
- [ ] Step 6: `Start with this word` opens the popup and keeps the typed word.
      Check: やま is still remembered after signing up, after logging in, and after
      closing the popup. Escape closes it. Phase 6 puts the word in the form.
- [ ] Step 7: Page title, description, share picture and compressed artwork.
      Check: the first picture loads quickly on a slow phone connection.
      Title, description, share picture and compressed artwork are done. In a slow phone
      test the words show after 2.5 seconds and the painting after 4.4. Still to improve.
- [ ] Step 8: Privacy, Terms and Data sources pages.
      Check: the text is real, and Sean has approved it. Then add the links to the footer.

Done when: a new visitor can go from the landing page to a new account.

## Phase 5: App frame and Home page

Goal: a calm place to start each visit.
API: `/entries`, `/entries/stats`, `/categories`, `/reviews/history`,
`/reviews/stats`, `/preferences`, and backend Phase 11

### The plan, agreed with Sean on 2026-12-27

| Place on Home | Content |
|---|---|
| Center | Add a word: practice squares, kanji choices, meaning, category, and a real field for notes or example. The only big box |
| Left | Words preview with search on top, and a button to the Words page |
| Right upper | Word of the day on the hanging scroll |
| Right lower | Practice question, short practice history, and a button to the Practice page |
| Bottom left half | Newest words |
| Bottom right half | The categories, four in a row, and Add category. Add and edit use the same modal |
| Left edge | Stats button. The stats slide over Home as a floating card |

- Bento is the arrangement, not a box around everything. No containers, or mild glass.
- From 1400px wide, Home follows the width and height of the window, like the hero. It takes
  80% of the window (1200 to 1800px), divided 18 : 69 : 18 with equal sides. From 800px high everything fits
  one screen. A lower window shows the upper part, with the last row one small scroll away.
- Newest words and Categories are frosted glass (`styles/glass.scss`): still transparent, with the
  mountains softly behind them.
- Saved or failed: a short toast in the center.
- Navbar like the landing page: Home, Words, Practice, and a menu with a profile card,
  Settings and Log out.

**Stats card:** total words and words by category. Weekly goal, streak, longest streak and
practiced words. Activity and words over time as two pages of one block. Hiragana above
katakana. Kanji collected, one row, with a link to all.

**User preferences,** saved by `/preferences` and changed on the Settings page:

| Level | Words in the word list and in newest words | Words of the day |
|---|---|---|
| `calm` | 3 | 1 |
| `steady`, the default | 5 | 3 |
| `intense` | 8 | 5 |

- Every feature has its own level. They are never linked. Words per practice round is a third
  one: 5, 10 or 20.
- The name Steady is used for now. Sean wants to see other names.
- Weekly goal: a dropdown with 10, 20, 30, 50 and 100 new words. 10 by default.
- List or grid on the Words page is not on the Settings page, but it is remembered in the
  account (`words_view`), also after logging out or in another browser.
- Time zone: sent by the website from the browser, not asked.
- Words of the day show **one at a time**. The time from 7:00 AM to midnight, 17 hours, is
  split evenly. Three words change at 7:00 AM, 12:40 PM and 6:20 PM. Five change every 3 hours
  and 24 minutes. From midnight to 7:00 AM the last word stays.

### Mockups

- [ ] Step 1: Home page. Desktop is drawn in all three levels, and the stats card is approved.
      Still to draw: phone, and a new user with no words.
      Check: Sean approves it, and it is written in the design notes.
- [ ] Step 2: Designs for the Practice page and Settings. The Words page is done, see
      [WORDS_PAGE_DESIGN.md](./WORDS_PAGE_DESIGN.md).
      Check: approved.
- From 2026-12-29, Sean's rule: no separate mockup page is kept up to date. A design is written
  in a context file and built straight in the real page.

### Build

- [x] Step 3: App frame: navigation, page heading, account menu, phone layout.
      `AppHeader.svelte`. Words, Practice and Settings have simple pages for now.
      Check: the current page is clear, and everything is reachable by keyboard.
- [x] Step 4: Home page with real data. Example or Note are two buttons, and an example has a
      Japanese and an English field. Newest words read from top to bottom: meaning, kanji,
      kana, English sound. In the Words block: あさ — asa.
      Check: it matches the approved mockup. Seen on Sean's localhost (2026-12-29), with no words yet.
- [x] Step 4b: The stats card, a drawer from the left. The numbers come from `/progress`.
      `features/stats/`, one component per block. It follows the height of the window, and a
      low window scrolls inside the card.
      Check: it matches the approved mockup. Seen on Sean's localhost (2026-12-29), with no words yet.
- [x] Step 5: First visit with no words.
      Check: the page leads to adding the first word and never looks broken.

- [x] Step 6: Tutorial for a new user: choose hiragana, katakana or kanji, then save three words in
      the real form. See [TUTORIAL_DESIGN.md](./TUTORIAL_DESIGN.md).
      Check: it does not start again after finishing or skipping.

Done when: a new user and a user with many words both have a useful Home page.

## Phase 6: Words

Goal: save, find, change and remove words. This is the heart of Omiyo.
API: `/entries`, `/entries/{id}`, `/entries/duplicates`, `/japanese/romanize`
Needs: backend Phase 10, the dictionary.

### Add and read

- [ ] Step 1: Add-word form inside the Home page: writings, romaji, meaning,
      category, notes, example.
      Check: a word with only kana and a meaning can be saved, and a word typed on
      the landing page is already filled in.
- [ ] Step 2: Romaji help. Suggest it from kana, and never replace what the user
      typed.
      Check: a hand-typed romaji stays.
- [ ] Step 3: Warn about a possible duplicate, without blocking.
      Check: adding 犬 twice shows the first one.
- [ ] Step 4: One-word page.
      Check: missing parts are left out, not shown as blank.

### Find

- [x] Step 5: Word list with pages and sorting.
      Check: it stays quick and readable with 500 words.
- [x] Step 6: Search by any writing, romaji, meaning or notes.
      Check: 犬, いぬ, inu and dog all find the same word.
- [ ] Step 7: Filter by category and writing. Keep the choices in the address.
      Category is done. The filter for writing (kanji, hiragana, katakana) is not.
      Check: refresh and Back keep them.

### Change

- [x] Step 8: Edit a word.
      Check: errors appear beside the right field, and typed text is not lost.
- [x] Step 9: Delete with a confirmation.
      Check: the message names the word.

Done when: all of this works on a phone with one hand.

## Phase 7: Categories

Goal: organize words your own way.
API: `/categories`, `/categories/{id}`, `/entries/stats`

- [ ] Step 1: Category list with word counts. General comes first and shows every
      word.
      Check: counts match the word list.
- [ ] Step 2: Add and rename a category, and choose its icon.
      Check: a blank name shows a clear message.
- [ ] Step 3: Delete a category.
      Check: one that still has words explains what to do first.
- [ ] Step 4: Open a category as a filtered word list.
      Check: it uses the same list as Phase 6, not a copy.

Done when: a user can make a category and move a word into it.

## Phase 8: Memory game

Goal: gentle practice with the user's own words.
API: `/games/sessions`, `.../answers`, `.../complete`

- [ ] Step 1: Setup: category or General, mode, and number of words.
      Check: a mode with no usable words explains why.
- [ ] Step 2: One question at a time, with calm progress.
      Check: it never says right or wrong during the game.
- [ ] Step 3: Summary with the E to S letter and the words worth another look.
      Check: the letter is gone after leaving, and is stored nowhere.
- [ ] Step 4: Handle a refresh, a lost connection and an expired game.
      Check: each has a kind message and a way forward.

Done when: a full game works by keyboard and on a phone.

## Phase 9: Review activity

Goal: see what was practiced, without judgment.
API: `/reviews/history`, `/reviews/stats`

- [ ] Step 1: Recently practiced words, grouped by day.
      Check: days follow the user's own time zone.
- [ ] Step 2: Simple totals and activity by category.
      Check: no score or failure appears.
- [ ] Step 3: Empty state.
      Check: it invites, and does not scold.

Done when: finishing a game shows up here.

## Phase 10: Polish

- [ ] Step 1: Compare every page with the gold reference page.
      Check: no local button, field or text styles.
- [ ] Step 2: Spacing, wording and long text on every page.
      Check: 375, 768, 1024, 1440 and 1920px have no overflow.
- [ ] Step 3: Small, calm transitions.
      Check: they stop with reduced motion.
- [ ] Step 4: Accessibility: keyboard, labels, contrast, `lang="ja"`.
      Check: axe finds no serious problem, and a screen reader can add a word.
- [ ] Step 5: Speed.
      Check: pages stay quick on a mid-range phone.

## Phase 11: Full test and debug

- [ ] Step 1: Sean tries the whole app by hand, and browser tests cover the main journey: sign up, add, find, edit, play,
      see activity, sign out.
      Check: all pass.
- [ ] Step 2: One user cannot open another user's word by changing the address.
      Check: it shows "not found".
- [ ] Step 3: Backend off, Redis off and slow connection.
      Check: each page explains the problem.
- [ ] Step 4: Chrome, Safari and Firefox, plus one real Android phone or iPhone.
      Check: known problems are listed.
- [ ] Step 5: Update the README and this plan.
      Check: a fresh copy runs by following it.

The frontend is ready when every phase is ticked and Sean has used it for a few
real study sessions. Then Phase 12: Launch, in the backend plan, comes last.

## Later

- Delete a user's words when they delete their Clerk account.
  **Decide before a public launch.**
- AI assistant, after the core works
- Stroke order, and a page for each kanji (KANJIDIC2)
- Dark mode
