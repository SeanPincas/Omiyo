# Styles

The gold reference: one approved version of every basic style. Pages use these files
and never write their own.

| File               | Owns                                                      |
| ------------------ | --------------------------------------------------------- |
| `colors.scss`      | Every color and its use                                   |
| `fonts.scss`       | The two font families                                     |
| `text.scss`        | Text sizes and styles, English and Japanese               |
| `layout.scss`      | Spacing, corners, shadow and widths                       |
| `backgrounds.scss` | Section backgrounds                                       |
| `buttons.scss`     | Every button and its states                               |
| `glass.scss`       | Frosted glass cards that show the painting behind them    |
| `liquid.scss`      | The moving light on the waves                             |
| `checkbox.scss`    | A square to tick                                          |
| `choices.scss`     | Picking one of several                                    |
| `fields.scss`      | Text boxes, dropdowns, labels, hints and errors           |
| `squares.scss`     | Practice squares for Japanese, and the sounds under them  |
| `switch.scss`      | The on and off switch                                     |
| `screens.scss`     | Screen sizes for `@media`. Import it where it is needed   |
| `tabs.scss`        | Tabs that are links                                       |
| `scenery.scss`     | Sizes of the valley and lake painting                     |
| `clerk.scss`       | Clerk's sign-in form                                      |
| `index.scss`       | Loads the files above, except `screens.scss`, for the app |

See them all at `/gold-reference`. The live site hides that page.

## Text

**Japanese colors, on every page (Sean, 2026-12-29):** kanji black, kana red, English sound and meaning
black. On a dark background: cream, pale red, cream. `Japanese` colors any Japanese text by itself, and
`Reading` does a kana with its sound. For other kana use the class `.kana`. The red is `--color-kana`.
Every meaning gets the class `.meaning`, which makes it heavier than the English sound. The title of a box gets
`.box-top`, with the red line below it, and `.box-middle` around both. All its spaces are `--box-space`.
Height that is left over goes to what the box holds (a longer scroll, higher tiles), never to a gap or margin.
A word without any kanji, such as コーヒー or すごい, is fully black: `Japanese` does it by itself, and the
class `no-kanji` around a word does it for its reading.
A text box can only have one color, so a box that also takes kanji stays black.

- `h1`, `h2`, `h3` and `p` need no class.
- `.on-painting` around words on a painting gives every letter a soft black shadow.
- `.text-lead` is for one introduction line. `.text-small` is for hints and labels.
- Put `lang="ja"` on all Japanese. It picks the Japanese font.
- `.japanese` is for sentences, `.japanese-word` for a word in a list or form, and
  `.japanese-display` for one large word.

## Buttons

Use the parts in `components/ui/`. Never write a `<button>` with its own look in a page.

| Part                        | Use it for                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------ |
| `Button` `kind="main"`      | The one main action on a screen                                                            |
| `Button` `kind="secondary"` | Another way forward, or a way back                                                         |
| `Button` `kind="quiet"`     | A small extra, such as "Add a note"                                                        |
| `Button` `kind="delete"`    | Only when something is lost for good                                                       |
| `IconButton`                | Edit, close, add. Always needs a `label`                                                   |
| `.button-square`            | With `.button-main`: a red square with only an icon. The menu button in the bar uses it    |
| `Choices`                   | Picking one of several. `look="tiles"` for a Japanese character, `"words"` for whole words |

- `large` is for the main button of a landing section, and `small` for the bar at the top.
- The waves fill the button, and a slow light shows part of them. It stands still for
  people who want less motion.
- While something is being saved, set `saving` and change the text to "Saving".
- On an ink black section, add the class `on-ink` around the buttons.
- The label and wave pictures are in `assets/buttons/`. Pictures cannot read
  `colors.scss`, so if a color changes, change it there too.

## Messages, dialogs and readings

| Part         | Use it for                                                                                                                                                                                |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Modal`      | A form or a question over the page                                                                                                                                                        |
| `.red-lines` | The red edge and inner line of paper that floats, as in `Modal` and the menu at the top                                                                                                   |
| `Toast`      | A short message on a brush stroke: green when something new is kept, red when it failed, black for the rest. Call `toast.show()` from `toast.svelte.ts`, or `toast.showWord()` for a word |
| `MoreLink`   | A quiet red link with an arrow, such as "Open all words"                                                                                                                                  |
| `Reading`    | Kana with its English sound. `dash` writes it as あさ — asa. Kana is never shown alone, except in the category list and on the red sun of the landing page (`kanaOnly`)                   |

## Fields

They look like Japanese writing practice paper. Every one has a `label`, and can have a
`hint` and an `error`. An error takes the place of the hint.

| Part                | Use it for                                                                                                                             |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `TextField`         | One line. `type="search"` for a search box                                                                                             |
| `LongTextField`     | Notes and sentences. Grows as you write                                                                                                |
| `Dropdown`          | Picking one from a longer list. For a few short ones use `Choices`. `onadd` puts a red plus in it. Choices with an `icon` become tiles |
| `Checkbox`          | A small extra to tick, such as "Don't show again"                                                                                      |
| `Switch`            | On or off, when it works right away                                                                                                    |
| `WordWritingFields` | A Japanese word: the sound box and the kanji box                                                                                       |
| `Field`             | Only to build a new kind of field                                                                                                      |
| `SquaresBox`        | Only to build a new box with practice squares                                                                                          |

- An error says what to do: "Write a meaning before saving."
- `WordWritingFields` is in `features/words/`. Its rules are in `wordWriting.svelte.ts`,
  and its words come from a `WordFinder`: sample words now, the dictionary later.
- Kana and romaji rules are in `lib/japanese/kana.ts`. They must match the backend.
- Very long words, and words with letters such as Tシャツ, use plain paper.

## Backgrounds

Two neighbouring sections never share one. Plain washi white is the page itself.

| Class                                       | Looks like                                         |
| ------------------------------------------- | -------------------------------------------------- |
| `background-stain`, `background-stain-soft` | A grey ink stain. Needs wide space above and below |
| `background-waves`                          | Faint waves. Put a plain patch behind text         |
| `background-ink`                            | Ink black. One section on a page, or a footer      |

`page-width` keeps the content of a section in the middle.

## Logo

Use `components/ui/Logo.svelte`, and put the class `logo-link` on a link around it. The files and
rules are in `assets/logo/README.md`.

## Scrollbar

`components/layout/brushScrollbar/` is on every page by itself: a black brush that leaves ink
while you scroll. The ink's length and drying time are at the top of `inkTrail.ts`. Phones and
tablets keep their own scrollbar.

## Tabs, scroll and scenery

| Part or class   | Use it for                                                                                |
| --------------- | ----------------------------------------------------------------------------------------- |
| `LinkTabs`      | Two or three pages that belong together, such as logging in and signing up                |
| `HangingScroll` | A Japanese hanging scroll around something special. Not for ordinary panels               |
| `scenery`       | The sizes of the valley and lake painting. Put it around `ValleyPicture` or `LakePicture` |

## Clerk's sign-in form

Clerk builds the form. `features/auth/clerkLook.ts` gives its buttons and fields our own classes,
and `clerk.scss` holds only what those do not cover.

## In a page's own styles

Write plain CSS in `<style>`, with nesting and `/* */` comments. No SCSS there: only the
files in this folder are SCSS. For screen sizes, write the numbers from `screens.scss`:

| Screen       | Start with                         |
| ------------ | ---------------------------------- |
| Phone        | No `@media`. Phone styles go first |
| Tablet       | `@media (min-width: 768px)`        |
| Small laptop | `@media (min-width: 1024px)`       |
| Large screen | `@media (min-width: 1400px)`       |

When a picture and words must fit the first screen, size them with `svh` too, because
windows are often short.
