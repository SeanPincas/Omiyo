# Words page design

Built on 2026-12-29. Changed to a table with a To learn list on 2026-12-31. All of it was decided by Sean.

## What it is for

Find a word, look at it, change it, delete it or add one.

## The page

| Part | Laptop | Tablet | Phone |
|---|---|---|---|
| Add a word | Opens the form of Home in a window | The same | Only the plus |
| Categories | A column on the left. A long one scrolls by itself | In the filter window | In the filter window |
| Order, list or grid | Beside the search | In the filter window | In the filter window |
| Filter button | None | In the row of the search | In the row of the search |
| Words | Table | Table | Cards, two in a row |
| To learn | Tab on the right edge, and a preview under the categories | Tab at the top right | Tab with only its icon |

- **Table:** Kanji, Kana, Sound, Meaning, Category, Notes / Examples, Added. Without kanji, that cell is blank.
- **Notes / Examples:** every word has the square button. It opens a window with both. Pale means nothing is written yet.
- **Cards:** a longer word has a row of its own (`isLong` in `wordText.ts`).
- **Pages:** 10, 25, 30 or 50 words, remembered in the account (`words_per_page`, migration `0014`).
- **Filter window:** nothing changes until the red button.
- **Grid:** squares of pale red practice paper, under headings such as Today and This week.

## A word up close

A click opens a dialog with the hanging scroll of the landing page on the left.

| State | Beside the scroll |
|---|---|
| Looking | Meaning, sound, example, note, category, the day it was added. Edit, Delete, and arrows to the next word (the arrow keys work too) |
| Editing | The form. The scroll changes along while typing. On a phone the scroll is hidden |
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
| The scroll, shared with the landing page | `features/words/WordScroll.svelte` |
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

**Not there yet:** a way to put words in the list. That comes with the games. Suggestion: a button on Word of the day.

## Not there yet

Several categories at once, a filter for kanji or kana only, and a warning for a double word.
