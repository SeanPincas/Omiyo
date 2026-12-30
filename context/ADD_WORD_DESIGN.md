# The add-word form on Home

Chosen by Sean on 2026-12-29 from five mockups: layout 4 (seals), on frosted glass instead of black
lacquer, with the katakana from design 3.

## What it does

| Part | Rule |
|---|---|
| **Look** | Class `glass`, exactly as the two boxes below it, with nothing extra behind it. Only as high as its content, so the last row stays in view |
| **Writing** | Three seals: Hiragana, Katakana, Kanji. The chosen one is stamped in red. The browser remembers the last one, and starts with Hiragana |
| **Typing** | In English letters or kana. The squares show the chosen writing |
| **Which one do you mean?** | Words from the dictionary, all in the chosen writing. Five at a time, with arrows in the side padding. The five boxes and the arrows always stay, empty when there is nothing, with the hint above them. The kanji keep their size, long meanings get smaller letters. Picking one fills in the meaning |
| **Changing the writing** | The picked word goes along: 白 white becomes しろ white |
| **Kanji only** | The word in katakana shows at the end of the line with the sounds |
| **No kanji known** | A field to type it. It empties when the sound changes |
| **Note, Example** | Two buttons, each opens a dialog. What was written shows in one line above them |
| **Translation** | While one example sentence is typed, the other fills itself in. Never over the user's own words |

## Translation

`translator.ts` uses the translator inside Chrome and Edge: free, no key, and the text stays on the
computer. The first time it downloads the languages. Other browsers do not have it, so there both
sentences are typed by hand. It can be wrong, and the dialog says so.

## Where it is in the code

`features/words/`: `AddWord.svelte` (the form), `WritingSeals.svelte`, `KanjiChoices.svelte`,
`WordExtras.svelte`, `wordWriting.svelte.ts` (what typing and picking do), `examplePair.svelte.ts`,
`dictionaryFinder.ts` (asks `/dictionary`, which asks the backend). Tests: `tests/home.e2e.ts`.

## Empty boxes (Sean, 2026-12-30)

Boxes without a word are windows to one quiet ink painting, in the style of the landing page but calmer:
one dark mountain, two pale ones, two slopes in front, seven pines, a red sun and three flat clouds of rounded bars. Each box
shows its own part, five on wide screens and three on phones. The picture is
`words/artwork/quiet-mountains.webp`. The sun and the clouds stand clear of the gaps between the boxes.
A flat, drawn version was too simple for Sean.

## Adding a category from the form

- The Category field ends with a red plus. The arrow sits just left of it.
- The plus opens the same "Add a category" window as the Categories card.
- After saving, the new category is chosen for the word right away. What was typed stays.
- The Categories card uses the shared red button, "+ Add Category". On laptops it is lower, so Home still fits without scrolling with 16 categories. On phones it is only the plus.
