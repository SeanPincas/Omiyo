# Words page design

Built on 2026-12-29, straight in the real page. This file is the design. There is no mockup.
Waiting for Sean's opinion.

## What it is for

Find a word, look at it, change it or delete it. Adding a word stays on Home.

## The page

| Part | Design |
|---|---|
| Title row | "Words", and Add a word, which leads to Home |
| Categories | A column on the left with icon and count. The chosen one has a red brush mark. Below 1024px it is one row that slides sideways |
| Tools | Search, then Newest, Oldest and A to Z, then list or grid |
| Headings | Today, This week, then the months. With A to Z, the letters |
| List | Four columns: writing, はし — hashi, meaning, category. On a phone, the meaning stands above the sound |
| Grid | Squares of pale red Japanese practice paper with a faint cross, one word in each |
| Bottom | The ink mountains from Home. After 40 words: Back, Page 1 of 3, Next |

No boxes around the parts. The practice paper is the only drawn frame.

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
| The dialog | `features/words/open/` |
| The address, and the headings | `features/words/wordQuery.ts`, `wordGroups.ts` |
| The scroll, shared with the landing page | `features/words/WordScroll.svelte` |
| Tests | `tests/words.e2e.ts` |

## Not there yet

Several categories at once, a filter for kanji or kana only, and a warning for a double word.
