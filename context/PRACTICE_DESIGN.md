# Practice: design notes

## Small practice on Home (built 2026-12-29)

Same layout as Word of the day: centered title, picture on the left, reading beside it, dots below.

- Questions come by themselves between 7:00 AM and midnight, shared evenly. At night the last one stays.
- Own setting, `questions_on_home`: Calm 3, Steady 5 (default), Intense 8. Not linked to other levels.
- After an answer it waits one minute before the next question comes. "Next word" brings one at once.
- Dots: red with a check = right, empty red circle = wrong, painted circle with a red sun = now,
  small grey = to come or missed. Only the first answer in each part of the day changes its dot.
- Results stay in this browser, for today only. The account only learns that a word was practiced.
- Code: `homePractice.svelte.ts` (logic), `partOfDay.ts` (time), `DayDots.svelte`, `BigReading.svelte`.

## Long words

Kana and sound share one row when they fit. Longer ones are stacked and shrink to 15px, then take
another row. The rule is in `wordSize.ts`.

## Practice page (not built, rules first)

Sean's wish: stats about practice and games on the left, a start card for Memory Game and Practice on
the right. A game is a session: start, then finish, cancel, win or fail. Practice has no end.

He wants to settle the games before any new mockup. Still open:

1. Which games: Memory Game, Karuta, Matching pairs, Shiritori, Fill in the sentence
2. What makes a session win or fail
3. Whether results are saved for the stats. `MEMORY_GAME_FEATURE.md` says ratings are not stored
