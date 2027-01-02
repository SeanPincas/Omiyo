# Words page design

Built on 2026-12-29. Changed to a table with a To learn list on 2026-12-31. All of it was decided by Sean.

## What it is for

Find a word, look at it, change it, delete it or add one.

## The page

| Part | Laptop | Tablet | Phone |
|---|---|---|---|
| Add a word | Opens the form of Home in a window. Always at the right end, in the row of the search | The same | Only the plus, right of the title |
| Categories | A column on the left. A long one scrolls by itself | In the filter window | In the filter window |
| Order | The column titles. The grid has it beside the search | The column titles, and the filter window | In the filter window |
| List or grid | Between the search and Add a word | In the filter window | In the filter window |
| Filter button | None | In the row of the search | In the row of the search |
| Words | Table | Table | Cards, two in a row |
| To learn | Tab on the right edge, and a preview under the categories | Tab at the top right | Tab with only its icon |

- **Table:** Kanji, Kana, Sound, Meaning, Notes / Examples, Category, Date Added. Without kanji, that cell is blank.
- **Columns:** the word, its meaning and its notes stand close together, from the left. Category is centered, and
  Date Added ends at the right edge. All widths are set. Only Meaning and Notes share the room that is left.
- **Sort icons:** always after the title, also at Date Added.
- **Sorting:** Kanji, Kana, Sound and Meaning sort A to Z, and a second click Z to A. Date Added switches
  between newest and oldest. The title in red is the one in use, and its icon shows the way (`SortTitle.svelte`).
- **Kanji and Kana** follow あいうえお, as in a dictionary. Words without kanji come last under Kanji.
- **Notes / Examples:** laptops show the sentences in the row, two lines each at most. Tablets and phones have the
  square button, which opens a window with both. Pale means nothing is written yet.
- **Cards:** a longer word has a row of its own (`isLong` in `wordText.ts`).
- **Frosted glass:** the row with the column titles and the row with the pages are glass (`styles/glass.scss`). On
  laptops the pages lie on the list, so the words go by behind both.
- **Rule for lists that scroll (Sean, 2027-01-01):** half of the last item in sight shows, so it is clear that there is
  more. The scrollbar only shows while someone scrolls. Shared: `components/ui/scrollingList.ts` and the class `scrolls`.
- **No words to show:** a red ink circle (円相) with a small picture stands in the middle, with "No words yet", "No words in
  this category yet", "No word matches" or "Fetching words" (the circle is being drawn, only when it takes over 0.3 s).
  The row with the pages always stays. `page/InkCircle.svelte`.
- **Sound:** a word without kanji shows its sound in red and spelled, as "a - ka". A word with kanji keeps it black: "aka".
- **Pages:** 10, 25, 30 or 50 words, remembered in the account (`words_per_page`, migration `0014`). The page buttons
  always show, also with one page.
- **One screen from 1024px wide:** the list scrolls in its own place, with its titles on top and the page buttons under it.
  The page itself does not scroll. Phones and tablets scroll the page.
- **Filter window:** nothing changes until the red button.
- **Grid:** squares of pale red practice paper, under headings such as Today and This week.

## A word up close

A click opens a **washi white box with compartments**, the shape of the lacquer box of the Practice page (chosen by Sean on
2027-01-01, after detailed and very plain mockups). No gold dust and no animation. Shared look: `styles/washi.scss`.

**Flat only (Sean):** no neumorphism, so no pressed or raised boxes and no soft shadows. Phones have no compartments: one white
sheet comes up from below, with the word, its sound, meaning, category, and then the example and note under one thin line.

| State | Beside the large word |
|---|---|
| Looking | Compartments: meaning with category and day; each kana with its sound (without kanji: red a - ka); example and note. Edit, Delete, and arrows to the next word (the arrow keys work too) |
| Editing | The same window as Add a word, filled in with the word: writing, kana, picked kanji, meaning, category, note and example. Title "Edit word", button "Save changes". There is no second form. Closing it goes back to the word |
| Deleting | One question with the word in it: Keep it, or Delete word |

## Rules

- Search, category, order and page are in the address, so refresh and Back keep them.
- List or grid is remembered in the account (`words_view`).
- Colors: kanji black, kana red, English sound and meaning black. A word without kanji is fully black.
- The page follows the width and height of the window with `--u`, like Home.
- Practice order (latest, oldest, category) belongs on the Practice page, not here.

## Where it is in the code

| What | Where |
|---|---|
| Page and its data | `routes/(app)/words/` |
| Parts of the page | `features/words/page/` |
| To learn: the tab, list and preview | `features/toLearn/` |
| The form of Home in a window | `features/words/AddWordModal.svelte` |
| The dialog | `features/words/open/` |
| The address, and the headings | `features/words/wordQuery.ts`, `wordGroups.ts` |
| The scroll of the landing page | `features/words/WordScroll.svelte` |
| Tests | `tests/words.e2e.ts` |

## To learn

Words for later. They are not in the practice or the stats until they are added.

**Backend** (migration `0013`, `app/services/to_learn_service.py`, tests in `test_to_learn.py`).

| Address | What it does |
|---|---|
| `GET /to-learn` | The words, newest first, and how many |
| `POST /to-learn` | Adds up to 50 words. Words already in the list or the journal are left out |
| `DELETE /to-learn/{id}` | Removes one |
| `POST /entries` | Saving a word in the journal takes it off the list |

**What fills it:** skipping the tutorial (`toLearn/keepForLater.ts`). Later also the games. Suggestion: a
button on Word of the day.

## Not there yet

Several categories at once, a filter for kanji or kana only, and a warning for a double word.

## Small rules

- **Note and Example buttons:** a red bookmark with a check on the top right corner when something is written. On phones the lines that preview the text are hidden, so Save stays in sight.
- **Per page:** one outlined button, the words above the number. Each press goes to the next number: 10, 25, 30, 50, then 10 again. The list follows after the last press.

## Windows on phones (up to 767px)

Three shapes, chosen with `phone` on `components/ui/Modal.svelte` (Sean, 2027-01-01). Not one shape for all.

| Shape | For | Used by |
|---|---|---|
| `full` | A long form or a game. Fills the screen under the navbar, which stays light and in sight (`--navbar`). The save button is always in sight | Add word, Edit word, games |
| `sheet` | Something to read or write. Comes up from below, as high as its content | Word window, notes and examples, writing a note or example |
| `center` (default) | A question or a few choices. Short, in the middle | Delete, Filters, category, tutorial |

**Category fields (`components/ui/Dropdown.svelte`):** on every screen the field opens a picker in the middle of the screen, small tiles,
four in a row. The same in Filters, in Add and Edit word, and on Home. In Filters each tile also has its number of words. One tap picks at
once. The X or a tap beside the picker closes only the picker. At most five whole rows: with more it scrolls, and half of row six shows. Not chosen: tiles straight in the Filters window, a field to type in, a bottom sheet,
and a list that opens upwards on laptops.
