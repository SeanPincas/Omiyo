# Omiyo Landing Page Design Handoff

## Purpose

This document plans the Omiyo public landing page before implementation. It is
intended as a handoff for Claude Code when the SvelteKit frontend is ready.

The landing page should explain Omiyo quickly, communicate its calm Japanese
vocabulary-journal identity, and guide visitors toward creating an account or
trying the application.

**Status: design A, "The valley", was chosen on 2026-12-26.** The structure,
wording and colors below are the ones to build. Real code starts after the
backend fixes and the frontend plan are ready.

## Approved design at a glance

- **Mockup:** https://claude.ai/artifact/MCU4T9Lh6FFNSHTPYwBHhm (private to
  Sean's account). Use the boards `A. The valley` and `A. Phone`. Boards B and C
  were not chosen.
- **Idea:** an ink-painted valley meets a lake that mirrors it. The visitor's
  first word starts on the calm water.

| # | Section | Background |
|---|---|---|
| 1 | Hero: the valley | Painting on washi white |
| 2 | Lake: "Start with one word you know." and "Your Japanese learning, organized your way." | Same painting, mirrored in water |
| 3 | Keep every part of a word together. | Light grey ink stain on washi white |
| 4 | How Omiyo works | Plain washi white |
| 5 | Find words by the way you remember them. | Light grey ink stain on washi white |
| 6 | Review without the pressure. | Washi white with the faint wave pattern |
| 7 | Kana and kanji | Ink black, `--color-ink` |
| 8 | Final sign-up, mountains, footer | Washi white, then a dark footer |

"Washi white" is `--color-old-white`.

### Decisions and why

- **Two neighboring sections never share a background** unless they are one
  scene. Two washi white sections in a row, one with waves and one without,
  looked like a mistake.
- **Grey sections are painted stains, not flat color.** Flat grey with hard
  edges looked wrong beside the painted hero. The stain has uneven soft edges,
  several light greys and no black. It fills the section, with little bare white.
- **The lake is one section.** The word box and "Your Japanese learning..." sit
  together, with no large gap between them.
- **The word box is centered on the lake.** The two texts are stacked at the
  lower left, with the boat and mirrored sun at the lower right.
- **The lake must stay visible.** Use only a thin glow around the text on the
  water, not a large patch of mist.
- **Black is used for one section only.** More would make the page heavy.
- **The artwork is original.** Stock and reference pictures were used only for
  mood. Do not copy them.

## Image references

The project reference images are stored in `image-references/`:

- `hero-mountains-ink-01.png` — foggy black ink mountain atmosphere
- `hero-mountains-red-tree-02.png` — red tree and distant red sun reference
- `hero-mountains-print-03.png` — framed Japanese landscape composition
- `hero-mount-fuji-red-sun-04.png` — dark mountain and red sun contrast
- `hero-foggy-mountains-05.png` — pale fog and layered mountain depth
- `wave-pattern-reference-01.png` — approved Japanese wave pattern reference

These are visual references for composition, texture, and mood. They are not
automatically approved production assets; final artwork should be created or
licensed appropriately before release.

## Landing-page goals

1. Explain what Omiyo is within the first screen.
2. Show that users record vocabulary they personally learned.
3. Explain the difference between Omiyo and a full language course app.
4. Introduce categories, Japanese writing systems, review history, and the
   memory game.
5. Create a calm, trustworthy first impression.
6. Lead users to one clear primary action: start recording vocabulary.

## Audience

- Beginners learning hiragana, katakana, and kanji
- Learners who want a personal vocabulary notebook without a large course
- Users who already study elsewhere and need a place to organize words
- Learners who prefer gentle review over competition and streak pressure

## Page layout

```text
Header / Navigation
        ↓
Hero: the valley
        ↓
Lake: word box, then the product explanation
        ↓
Vocabulary entry preview
        ↓
How Omiyo works
        ↓
Category organization
        ↓
Gentle memory review
        ↓
Japanese writing systems
        ↓
Final call to action
        ↓
Footer
```

## Section plan

### 1. Header

Content:

- Omiyo wordmark
- Short navigation links: Features, How it works, Review
- Login link
- Primary button: `Start learning`

Behavior:

- Sticky or compact header after scrolling
- Mobile navigation collapses into a menu
- Keep the header quiet and spacious

### 2. Hero section

Approved headline:

```text
Remember the Japanese you learn.
```

Approved supporting text:

```text
A calm vocabulary journal for the words, readings and kanji you discover
along the way.
```

Primary CTA:

```text
Start your vocabulary journal
```

Secondary CTA:

```text
See how it works
```

Visual direction:

- Warm dirty-white aged fabric background
- Blackish ink-wash mountain layers
- Distant mountains fading into pale fog
- A red sun as the main color accent
- Small black bird silhouettes in the open sky
- Pale, flat Japanese clouds that drift, flow like liquid, melt away and come back in a new form. Their rows
  always stay linked. They are around the sun, mirrored in the lake, over the torii with their reflection, and
  behind and before the high mountains at the end. All in `landing/clouds/`: `cloudLife.ts` is how a cloud lives,
  `drawCloud.ts` draws it, `skies.ts` is where they are, `Clouds.svelte` shows a sky
- Black foreground tree silhouettes
- Optional single accented tree using muted red foliage
- Japanese ink-painting atmosphere without becoming a literal painting frame

Text sits at the upper left and the red sun at the upper right. The bottom edge
of the picture is the shoreline, where the lake begins.

Parallax is optional and was not part of the mockup. If it is added, the artwork
needs separate layers, and the lake reflection must still line up:

```text
Layer 1: aged fabric / old-white background
Layer 2: distant pale fog mountains
Layer 3: middle gray-black mountains
Layer 4: red sun and distant birds
Layer 5: dark foreground ridge and black trees
Layer 6: optional accented tree or brush detail
Layer 7: hero text and call-to-action
```

The mountains should fade progressively rather than appear as hard-edged
illustrations. The red sun should remain visually stable while the mountains,
fog, birds, and trees move at different, restrained speeds.

The hero text should sit in an area with enough negative space—usually the
left or lower-left side—so it remains readable over the artwork. Use a soft
old-white translucent text backdrop only if the artwork reduces contrast.

The hero should communicate Omiyo through atmosphere first, then introduce the
vocabulary product through the headline and CTA. The valley should not be
covered by a large vocabulary card. The word box belongs on the lake below it.

### 3. Lake

The lake continues the hero with no gap. Mountains, trees and the red sun mirror
straight down from the real ones, at the same distance from the shore.

**Word box, centered on the water**

```text
Start with one word you know.
Type it in kana. Omiyo fills in the romaji.
[ やま ] [ yama ]  Start with this word
やま   ねこ   ありがとう   コーヒー
```

- Typing kana shows romaji right away. The four sample words fill the box.
- An empty box shows a quiet `romaji` placeholder. Kanji shows
  `Kana only, please`.
- The romaji must match the backend rules. See Phase 9, Step 4 in
  [BACKEND_IMPLEMENTATION_PLAN.md](./BACKEND_IMPLEMENTATION_PLAN.md).
- `Start with this word` opens a sign-up or log-in popup. Afterwards the user
  arrives on the Home page with the typed word already in the add-word form. See
  F3 in [FRONTEND_IMPLEMENTATION_PLAN.md](./FRONTEND_IMPLEMENTATION_PLAN.md).

**Product explanation, stacked at the lower left**

```text
Your Japanese learning, organized your way.
You already study somewhere: a class, an app, a show with subtitles. Omiyo is
where the words go afterwards, so you can find them again.
```

**Built on 2026-12-27 with the final parts:** the word box uses practice squares, with the
romaji under each square, and the sample words are wave tiles. Typing `yama` also gives
やま.

**Choice of writing (Sean, 2026-12-29):** above the box stand Hiragana, Katakana and Kanji.

| Choice | The box | The button that pops up |
|---|---|---|
| Hiragana | とり | とり tori |
| Katakana | トリ | トリ tori |
| Kanji | typed in hiragana or katakana | 鳥 tori, up to three when a sound has several |

The four sample words follow the choice. The chosen writing goes along to the add-word form on Home, and
the tutorial does not start over a word that someone brought along. Code: `landing/wordBox.svelte.ts`.

**Movement**

- Light streaks drift slowly over the reflections.
- A tiny boatman in a long boat drifts beside the mirrored sun.
- Both stop when the visitor prefers reduced motion.

### 4. Vocabulary entry preview

Heading:

```text
Keep every part of a word together.
```

Supporting text:

```text
Writing, readings, meaning, notes and an example, all in one entry.
```

Show a normal vocabulary panel, not notebook cards: a searchable word list on
the left, and one large character with its details on the right.

```text
犬   dog
Hiragana   いぬ
Romaji     inu
Category   Animals
Example    犬が好きです。 I like dogs.
```

- Sample words: 犬, 雨, 駅, 水, 本, 家. Clicking one changes the details.
- Search works on the samples. No result shows a short message with a hint.
- Label the words as samples.

### 5. How Omiyo works

Three steps, in a row on desktop and stacked on mobile:

1. `Add a word`: Write it down with its reading and meaning while it is still
   fresh.
2. `Organize it`: Put it in a ready-made category, or make one that fits how you
   think.
3. `Review gently`: Come back when you are ready. Nothing breaks if you skip a
   day.

A thin mountain ridge line connects three small red suns, one for each step. On
mobile it becomes a vertical line. This replaces the earlier idea of one Lucide
icon per step. Each step follows the same word, 雨.

### 6. Category organization

Heading:

```text
Find words by the way you remember them.
```

Supporting text:

```text
Start with ten categories and add your own. General always shows everything
together.
```

Show `General` first and larger, because it combines every word. Below it, list
the ten ready-made categories from the backend, each with one Japanese word:

Daily Life 朝, Communication 言葉, Food & Drinks 水, Animals 犬, Nature &
Environment 雨, Travel & Transportation 駅, Home & Family 家, School & Work 本,
Culture 祭り, Science & Technology 星.

### 7. Gentle memory review

Heading:

```text
Review without the pressure.
```

Content:

```text
The memory game uses your own words, from one category or all of them. There is
no timer and no leaderboard.

Finish with a simple E–S reflection, then see which words deserve another look.
The letter is not saved.
```

A large red sun holds 猫, ねこ without its English sound, and a `What does this mean?` button.
Below the sun two answers show one after the other in the same place, 3.6 seconds each. The sun
never moves while they come and go (Sean, 2026-12-29):

```text
Answer: ねこ means ne - ko
Answer: 猫 means cat
```

They come by themselves about 2 seconds after the sun is in view, and each time the button is pressed. Keep the waves from showing through the sun or behind the text.

Do not advertise leaderboards, streaks, rankings, speed, or permanent scores.

### 8. Japanese writing systems

The one ink-black section, with large characters in washi white:

```text
あいう        アイウ        犬猫山
HIRAGANA     KATAKANA     KANJI
```

The names are in capitals, centered under their characters (Sean, 2026-12-29).

Supporting text, which is also the section heading:

```text
From kana to kanji, record the scripts you are learning and see their readings
in one place.
```

This section should be educational but not behave like a full lesson.

### 9. Final call to action

Heading:

```text
Start collecting the Japanese you remember.
```

Primary CTA:

```text
Create your Omiyo journal
```

Secondary text link:

```text
Already have an account? Log in
```

A mountain ridge runs into the dark footer below the button.

### 10. Footer

Include:

- Omiyo wordmark and short description
- Login and registration links
- Privacy link placeholder
- Terms link placeholder
- Data-source attribution link placeholder
- Copyright

## Content tone

Use language that is:

- Calm
- Encouraging
- Clear
- Personal
- Non-competitive

Avoid:

- Guaranteed fluency claims
- Urgent pressure
- Streak language
- Score comparisons
- “Master Japanese fast” messaging
- Overly formal academic language

## Hero and lake on each screen

Sean's rule, 2026-12-27: **the words and the painting are one scene on every
screen.** Never stack plain text above or below the painting.

- **Phone:** the painting is split into pieces, so each can be placed around the
  words. Use `valley-phone`, `lake-phone`, `sun-phone` and `sun-reflection-phone` in
  `image-references/landing-page-artwork/`. The sun sits beside the introduction, and
  the mountains start under the buttons. The word box floats on the water.
- **The reflection matches the sun:** same left position, and the same distance below
  the shore as the sun is above it.
- **Mist:** words on the water always have a soft washi white mist behind them, on
  every screen, so they stay easy to read.
- **1500px and up:** the title and page width grow with the screen.
- **The first screen fits the window** (Sean, 2026-12-27): from 1024px, the title,
  buttons, sun, mountains, forest and shore all show without scrolling. The sizes follow
  the window's height as well as its width. The sun is its own picture on every screen.

Exact values are at the bottom of `frontend/src/routes/(public)/+page.svelte`. The canvas
shows the earlier, taller version.

## Behind the end of the page

Pulling the page up past the footer shows the blank white sheet the page is painted on. It stays
white (Sean, 2026-12-29), with `終わり owari — the end` in ink on it. It is `components/layout/PageEnd.svelte`. Nobody sees it without pulling.

## The scroll on the sign-in page

The page opens with the scroll rolled up. It unrolls when the form is there, for Log in and for
Register. Changing the tab has this order (Sean, 2026-12-29):

1. The scroll rolls up.
2. The painting moves, down to the lake or up to the valley. The scroll stays closed.
3. When the painting has settled, the scroll opens with the other form.

The times are in `features/auth/rollingForm.svelte.ts`. The popup on the landing page has no painting,
so its scroll opens again right after step 1.

### The name beside the scroll

On windows from 1024px, "Omiyo" ripples away like a reflection and `お美代`, with おみよ — omiyo
under it, comes out of the ripple, then back again (Sean, 2026-12-29). Each stays about 4.6 seconds.
The words below never move. The Japanese word and the times are in `features/auth/nameShow.svelte.ts`.
It is the name in kanji, from the third idea on the logo canvas.

## Review question on the red sun

"What does this mean?" is plain white text on the sun, with no box behind it, on every
screen (Sean, 2026-12-27). It is still a real button: underlined on hover, with a white
focus outline.

## Visual and typography rules

Follow [FRONTEND_DESIGN_HANDOFF.md](./FRONTEND_DESIGN_HANDOFF.md):

- Dirty-white aged fabric primary background
- Very light grayish old-white lower or secondary sections
- Literata for all English text (changed 2026-12-27, so the mockup shows older fonts)
- IBM Plex Sans JP for all Japanese text, small and large
- Animated Lucide icons, as FRONTEND_DESIGN_HANDOFF describes
- Custom ink marks only as restrained decorative accents

### Wave pattern

Keep the Japanese wave pattern as a secondary visual motif. It may be used as:

- A very low-opacity section texture
- A footer or divider pattern
- A subtle background behind category or review content
- A small decorative strip near the bottom of the landing page

Do not use the wave pattern as the dominant hero background. The hero remains
the foggy mountain, red sun, bird, and tree composition.

## Responsive behavior

Desktop:

- Hero and lake as described above
- Three steps in a row
- Categories in two columns beside the heading

Tablet, about 761 to 1180px:

- The valley picture sits below the hero text, so the sun never touches it
- The word box stays centered on the lake

Mobile, up to 760px:

- Order on the lake: reflection and boat, word box, then the two texts
- The word box stacks: kana, romaji, button
- The entry preview shows its words as a row that can be swiped
- The three steps and the writing systems stack vertically
- Navigation becomes a menu with Features, How it works, Review and Log in
- Grey stains use their own tall versions, so they are not stretched

## Accessibility requirements

- Use one clear `h1` in the hero
- Maintain logical heading order
- Provide descriptive labels for icon buttons
- Keep text readable against old-white backgrounds
- Do not rely on red alone to communicate state
- Add `lang="ja"` to Japanese examples
- Respect reduced-motion preferences
- Ensure keyboard users can reach every CTA

## Implementation boundaries

- This document covers only the public landing page. A separate Home page for
  signed-in users holds the real features. See
  [FRONTEND_DESIGN_HANDOFF.md](./FRONTEND_DESIGN_HANDOFF.md).
- The word box, word search and review button here are samples. They show how
  Omiyo feels and do not read or save user data.
- The landing page is public and does not require authentication.
- It should not make direct database requests.
- Authentication buttons should route to the SvelteKit auth pages.
- Product screenshots or previews may use static mock data initially.
- The Claude API must never be called directly by the landing page.
- The landing page should not imply that Omiyo is a full Japanese course.

## Handoff checklist

- [x] Approve the section order. Design A, 2026-12-26.
- [x] Approve the hero headline and CTA wording.
- [x] Approve the vocabulary example: 犬.
- [x] Approve whether screenshots or illustrated mockups are needed: painted
      artwork and a working sample panel, no screenshots.
- [x] Save the final artwork files in the project. They are in
      `image-references/landing-page-artwork/`.
- [x] Decide whether the word typed on the lake is kept after registration. Yes,
      2026-12-26.
- [ ] Approve the sign-up and log-in popup. The mockup is on the same canvas as
      design A.
- [ ] Write the real Privacy, Terms and Data sources pages.
- [x] Build the public landing route. 2026-12-27.
- [x] Add responsive behavior. 320 to 2560px.
- [ ] Add keyboard and screen-reader testing.
- [ ] Connect authentication CTAs.
