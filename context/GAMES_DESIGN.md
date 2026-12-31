# Games and practice

The rules for the Practice page. Sean decides them, and they change as we go: update this file first, then the
code. Started on 2026-12-31. Nothing here is built yet. Animated mockup: "Omiyo game mockups" on claude.ai.

**Decided** = Sean said it. **Suggestion** = Claude's idea, waiting for a yes.

## What we make

| Group | Feel | Games |
|---|---|---|
| Memory games | A session: win, fail or stop | Karuta, Shiritori, Matching pairs, Odd one out |
| Practice | Relaxed and chill | Omikuji, Kana scramble, Kanji drawing |

- Karuta replaces the old memory game (`MEMORY_GAME_FEATURE.md`).
- For later, because they need much more content: Fill in the sentence, Kana crossword, Listening.
  Suggestion: Listening becomes a switch in Karuta, because in real Karuta someone reads the cards aloud. The
  browser's own voice can do that, so no voice is stored. Fill in the sentence can become a relaxed practice with
  the player's own example sentences. The crossword is dropped.

## Rules for all 4 memory games

**Decided**

1. Before a game, the player chooses the form: Hiragana, Katakana or Kanji. The first time it is Hiragana.
2. The last form is remembered for every game, also after a refresh and in a new browser.
3. The intensity sets the number of turns. Each turn ends right or wrong.

| Intensity | Turns | Lives | Matching pairs |
|---|---|---|---|
| Calm | 5 | 3 | 5 cards left, 5 right |
| Steady | 7 | 3 | 7 cards left, 7 right |
| Intense | 10 | 3 | 10 cards left, 10 right |

4. Every intensity has 3 lives, shown as red suns. (Changed on 2026-12-31: first it was only for Intense.)
5. The win and fail screens stay as in the mockup: the red sun 勝 with falling petals, and the dark 負.
6. Win: all turns are played and at least one life is left. A perfect win: no life was lost.
7. Fail: the third life is lost, and the game stops there.
8. Every game gives a rank, also a failed one, because it encourages. See Ranks.
9. The words are first of all the player's own saved words. If there are too few, Omiyo adds the rest. Example:
   Intense needs 10, the player has 7, so Omiyo adds 3. Added words fit the intensity: Calm gets easy words only.

**Suggestion**

- A mistake puts out one sun and ends that turn. The right answer is shown for a moment, except in
  Matching pairs and Shiritori.
- The intensity is remembered in the same way as the form.
- The cards in Karuta and Matching pairs show no English sound, because that would give the answer away. It is
  shown after the answer.
- To remember a choice in a new browser, it is saved in the account, not only in the browser. This needs a
  small change in the database.

## Ranks

**Decided** by Sean on 2026-12-31. He has not played with it yet, so it may still change after the first real game.

Calm and personal, not competitive: no points, no speed, no comparing with others. Every result gets a rank.

- **A win counts the lost lives:** none is S, one is A, two is B. The same in every intensity (Sean's wish).
- **A failed game counts the right turns:** C, D or E. A game fails at the third mistake, so at most 2, 4 or 7
  turns can be right. Two thirds of that is C, one third is D, less is E.
- The order does not matter, except that the third mistake ends the game.

| Lives lost | Calm, 5 turns | Steady, 7 turns | Intense, 10 turns |
|---|---|---|---|
| 0 | S | S | S |
| 1 | A | A | A |
| 2 | B | B | B |
| 3, failed: C | 2 right | 3 to 4 right | 5 to 7 right |
| 3, failed: D | 1 right | 2 right | 3 to 4 right |
| 3, failed: E | 0 right | 0 to 1 right | 0 to 2 right |

Example: Intense, 7 right, then 3 wrong. The game failed, and 7 right is a C.

Names (suggestion): S full bloom 満開 mankai, A seven parts open 七分咲き shichibuzaki, B half open 五分咲き
gobuzaki, C three parts open 三分咲き sanbuzaki, D first blossoms 咲き始め sakihajime, E buds 蕾 tsubomi.

On the win and fail screens a branch has one flower for every turn: a right turn is an open blossom, the others
are buds. The letter and the name stand below it.

## Rules for each memory game

| Game | One turn | Status |
|---|---|---|
| Karuta | Omiyo shows a meaning. Tap its card on the mat | Decided. Suggestion: 8, 10 or 12 cards on the mat, always more than the turns |
| Shiritori | Omiyo says a word. Answer with one that starts with its last kana | Decided. A word can be used only once (decided). See Shiritori rules below |
| Matching pairs | Japanese cards on the left, meanings on the right, never mixed. The question is "Which kanji was rain?", not "Where was that card?" | Decided. Suggestion: the left cards lie open, and the meanings are turned over one by one. A wrong pair stays on the board |
| Odd one out | Four lanterns, one from another category | Decided as a game with turns and lives |

### Shiritori rules

**Decided:** a word that was already used is not allowed. It shakes, and the earlier card is pointed out.

**Suggestion**, from the rules Sean looked up on 2026-12-31:

| Case | In Omiyo |
|---|---|
| Ends in ん | Costs one life. In real life the player loses at once |
| Already used | Costs one life |
| Kind of word | Nouns that are in the dictionary. Loanwords count |
| Hiragana or katakana | Both are the same sound: りんご, then ゴリラ |
| Small kana, きゅ しょ じゃ | Both are right: the whole sound (しゃ) or the small one made big (や) |
| Long sound, カウンター | The line is skipped, so た. Its vowel, あ, is right too |
| ゛ and ゜ | May be added or dropped: スープ, then ふろ |
| ず and づ, じ and ぢ | The same sound |
| Time limit | None, to keep it calm |
| Omiyo's own words | Never end in ん, never repeat, and always leave a word that can follow |

When two answers are possible, the friendlier one counts. Not used: two-kana overlap, English shiritori, 3+ syllables.

### Playing by category

**Decided:** Sean likes it. **Suggestion** for how:

- The start screen gets "Words from", with all categories first. It is remembered like the form.
- Karuta, Matching pairs and Shiritori have it (Shiritori decided by Sean on 2026-12-31). Odd one out does not need
  it, because it already plays with categories.
- In Shiritori, Omiyo's words come from the category. The dictionary does not know which words are food or animals,
  so an answer outside the category never costs a life. Only the Shiritori rules do.
- If the category has too few words, Omiyo adds words of the same category. For a category the player made,
  such as Colors, Omiyo may have none. Then it adds words from all categories and says so.

## New words after a game

**Decided:** after a game, a window shows the words that Omiyo added. The player picks the ones to keep, with the
same selected look as the cards. They do not go into the journal directly, but to a list for later on the Words
page, like a wishlist.

**Decided:** the list is called **To learn** (2026-12-31).

**Suggestion** for the rest

- Nothing is selected at first. "Not now" closes the window. Without added words there is no button.
- Words page: a second tab, "To learn", with the number. Each word has Add and Remove.
- Add opens the Add a word form, filled in, so the category and note can be checked before saving.
- These words are not used in games and not counted in the stats until they are added. A word is in the list only once.
- Backend: built on 2026-12-31. See `WORDS_PAGE_DESIGN.md`, also for where the list will be shown.

## Practice

| Practice | Rules | Status |
|---|---|---|
| Omikuji | No sticks and no stand. Charms or notes hang from a bamboo, on branches to the left and right at different heights, at most 10 branches | Decided. How a charm appears is open. Suggestion: tap the bamboo, wind moves the leaves, and one charm lets go, floats down and opens |
| Kana scramble | Tap the kana in the right order | Suggestion: only relaxed, with no turns and no lives |
| Kanji drawing | Just draw. No score, no fail | Decided |

## Cues

**Decided**

- **Wrong:** the card shakes.
- **Right:** the card gets a red border and floats up toward the player, above the other cards. A circle with a
  check appears at its top right corner. The card goes back to its place, then slowly disappears.
- **Shiritori:** after Answer, the card first comes into the row. Wrong: it shakes and disappears, and the player
  types another word. Right: the same cue as in Karuta, but the card stays in the row.
- **Matching pairs:** both cards of the pair always get the cue, right or wrong. After a mistake the right card is
  not shown, because the pair stays on the board and that would be a hint.
- **Odd one out:** a wrong lantern sways and its light goes out. The right one glows strongly, with the check.
- Cards with Japanese on them are never tilted, also while they move, so strokes and positions stay correct.

**Open: sounds.** Suggestion: yes, few and soft, made by code (no files and no cost), and off until the player
turns them on. They can be tried in the mockup. A sound is never the only sign of right or wrong.

## Still to decide

1. The suggestions above.
2. Are game results saved for the stats on the start page?
3. The start page layout: A, B or C.
4. Where Omiyo's added words come from, sorted into easy, medium and hard. Suggestion: a list we check by hand.
5. Katakana. Suggestion: only real katakana words, first the saved ones, then added ones.

## Build plan

**Suggestion**, waiting for Sean's yes. It replaces Phase 8 in the frontend plan. One game is finished first, so
Sean can play it and correct the rules before the other games are built on them.

| Phase | What Sean can see |
|---|---|
| 1. Backend: lives, turns, win, fail, rank, saved form and intensity | Nothing yet |
| 2. Practice page: the start page with all games. Games that are not ready say so | The page |
| 3. Karuta, from start to rank | The first real game |
| 4. Matching pairs, Odd one out, Shiritori | One game at a time |
| 5. To learn list, and words that Omiyo adds | The window after a game, the new tab |
| 6. Omikuji, Kana scramble, Kanji drawing | The practices |

## Changes

| Date | Change |
|---|---|
| 2026-12-31 | Ranks decided. The list is called To learn. Build plan suggested |
| 2026-12-31 | Simpler ranks, new words after a game, seeds, category in Shiritori |
| 2026-12-31 | Shiritori: no repeats, and the special cases. Playing by category |
| 2026-12-31 | Win, fail, ranks, and words that Omiyo adds |
| 2026-12-31 | Cues for Shiritori, Matching pairs and Odd one out |
| 2026-12-31 | First version. 3 lives in every intensity |
