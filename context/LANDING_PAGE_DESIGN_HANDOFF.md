# Omiyo Landing Page Design Handoff

## Purpose

This document plans the Omiyo public landing page before implementation. It is
intended as a handoff for Claude Code when the SvelteKit frontend is ready.

The landing page should explain Omiyo quickly, communicate its calm Japanese
vocabulary-journal identity, and guide visitors toward creating an account or
trying the application.

No landing-page implementation should begin until this structure and content
direction are approved.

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
Hero section
        ↓
Simple product explanation
        ↓
How Omiyo works
        ↓
Vocabulary entry preview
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

Suggested headline:

```text
Remember the Japanese you learn.
```

Suggested supporting text:

```text
Omiyo is a calm vocabulary journal for the words, readings, and kanji you
discover along your Japanese-learning journey.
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
- Black foreground tree silhouettes
- Optional single accented tree using muted red foliage
- Japanese ink-painting atmosphere without becoming a literal painting frame

The hero should use layered artwork suitable for gentle parallax movement:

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
vocabulary product through the headline and CTA. The artwork should not be
covered by a large vocabulary card.

### 3. Product explanation

Heading:

```text
Your Japanese learning, organized your way.
```

Content:

Explain that users can record kanji, hiragana, katakana, readings, romaji,
English meanings, notes, and example sentences in one place.

Use three simple supporting points:

- Record words as you learn them
- Keep readings and meanings together
- Return to them whenever you are ready

### 4. How Omiyo works

Use a three-step horizontal layout on desktop and vertical layout on mobile:

1. `Add a word`
   Record the Japanese writing, reading, meaning, and notes.
2. `Organize it`
   Place it in categories such as daily use, animals, food, or your own custom
   category.
3. `Review gently`
   Revisit your vocabulary through history and a temporary memory game.

Each step should use a Lucide icon and a small Japanese text example.

### 5. Vocabulary entry preview

Heading:

```text
Keep every part of a word together.
```

Show a normal vocabulary detail panel, not notebook cards:

```text
犬
いぬ   inu
イヌ   inu
dog
Category: Animals
```

Supporting text:

```text
Record kanji, hiragana, katakana, pronunciation, translation, notes, and
example sentences in one focused entry.
```

### 6. Category organization

Heading:

```text
Find words by the way you remember them.
```

Show example categories:

- General
- Daily use
- Animals
- Food
- Nature and phenomena
- Travel
- Custom categories

The `General` option should be visually clear because it combines vocabulary
from all categories.

### 7. Gentle memory review

Heading:

```text
Review without the pressure.
```

Content:

Explain that the memory game uses the user’s own vocabulary and can practice
by category or across all entries.

Mention the temporary letter rating carefully:

```text
Finish with a simple E–S reflection, then see which words deserve another look.
```

Do not advertise leaderboards, streaks, rankings, speed, or permanent scores.

### 8. Japanese writing systems

Heading:

```text
From kana to kanji, keep your progress together.
```

Show a simple typographic row:

```text
あ い う え お     ア イ ウ エ オ     犬 猫 山
hiragana           katakana           kanji
```

Supporting text:

```text
Record the scripts you are learning and see their readings in one place.
```

This section should be educational but not behave like a full lesson.

### 9. Final call to action

Heading:

```text
Start collecting the Japanese you remember.
```

Supporting text:

```text
Build a vocabulary journal that grows with your learning.
```

Primary CTA:

```text
Create your Omiyo journal
```

Secondary text link:

```text
Already have an account? Log in
```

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

## Visual and typography rules

Follow [FRONTEND_DESIGN_HANDOFF.md](./FRONTEND_DESIGN_HANDOFF.md):

- Dirty-white aged fabric primary background
- Very light grayish old-white lower or secondary sections
- Plus Jakarta Sans for English interface text
- Noto Sans JP for normal Japanese text
- Shippori Mincho for occasional display Japanese
- Lucide Icons for interface icons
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

- Wide hero with text and Japanese vocabulary visual side by side
- Three-step process in a row
- Category examples displayed in a compact grid

Mobile:

- Hero content stacks vertically
- Japanese example remains large and centered
- Three-step process becomes a vertical sequence
- Navigation becomes a menu
- CTAs remain easy to reach with one hand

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

- The landing page is public and does not require authentication.
- It should not make direct database requests.
- Authentication buttons should route to the SvelteKit auth pages.
- Product screenshots or previews may use static mock data initially.
- The Claude API must never be called directly by the landing page.
- The landing page should not imply that Omiyo is a full Japanese course.

## Handoff checklist

- [ ] Approve the section order.
- [ ] Approve the hero headline and CTA wording.
- [ ] Approve the vocabulary example.
- [ ] Approve whether screenshots or illustrated mockups are needed.
- [ ] Build the public landing route.
- [ ] Add responsive behavior.
- [ ] Add keyboard and screen-reader testing.
- [ ] Connect authentication CTAs.
