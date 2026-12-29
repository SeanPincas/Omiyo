# Home on phones and tablets (below 1024px)

Decided by Sean on 2026-12-29. From 1024px Home keeps its laptop layout.

From top to bottom:

1. Stats tab on the left, below the header with some space, and "Add a word" in the middle
2. The add-word card. Closed at first, it slides down from its button. It fits the screen when open,
   with three kanji choices in sight; the others are one swipe or arrow away.
   While it is open the button is gone, and an X in the corner of the card folds it away.
   The card then starts at the top, with the Stats tab in front of it. On phones its title is in the
   middle, and the three writings stand below it
3. Word of the day and Practice on frosted glass, in the laptop layout: under each other on phones,
   side by side on tablets
4. Words, on frosted glass
5. Newest words, one slim row that can be pushed sideways
6. Categories, five in a row, icon and count above the name

- The card opens by itself for the tutorial, and for a word from the landing page.
- The names of the categories are the only letters below 15px there, because five share a phone.
- Code: `AddWordFold.svelte`, the class `glass-small`, and the media queries of each block.
- The word of the day: a wide scroll, centered together with its word.
- A dropdown is as wide as its field and has a small red scrollbar. On phones its list opens in the
  middle of the screen, over a dark page. This is in the gold reference, so every dropdown does it.
- The mountains stay at the bottom of the screen while scrolling, and the cards slide over them.
