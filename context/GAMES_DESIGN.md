# Games and practice

The rules for the Practice page. Sean decides them, and they change as we go: update this file first, then the
code. Started on 2026-12-31. Built on 2027-01-01: the saving of results and the Practice page (phases 1 and 2).
**Karuta is built** (2027-01-01), the other games are not yet. Animated mockup: "Omiyo game mockups" on claude.ai.

**The look of every game comes from that animated mockup** (Sean, 2027-01-01): the question card, turn dots, suns, empty places on
the mat, and the win and fail screens as they were first: the sign with kachi or make, the title, one sentence, and falling petals
on a win. Never redraw them from these notes. **No sakura branch and no flower names** there (Sean, 2027-01-01).
The same for laptop and phone: "Omiyo Karuta mockup" on claude.ai.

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

## The Practice page

**Decided** by Sean on 2026-12-31. (Curtains, a handscroll, one sentence and a garden were shown first, and not chosen.)

- Left: a dashboard with stats. Right: the games and practices to choose from.
- Each game or practice is a button that looks like a card. A slideshow shows one card at a time.
- A game opens in a large window (modal) over the page. A click outside never closes it.
- **Design B, the lacquer bento box** (2026-12-31): one black lacquer tray, and each stat is a compartment in red or
  black. The game cards are black lacquer lids with gold drawings, and lift when pointed at. Mockup: "Omiyo Practice
  page mockups" on claude.ai.
- **Flat (2027-01-01):** the box and the lids are plain colors. No neumorphism: no shine, no pressed or raised edges, no soft
  shadows. Only the mastered letters glow.
- Two slideshows under each other: Memory games above, Practice below (layout 2). The plain white boxes of that
  mockup were not to his liking.

- **Stats** (chosen by Sean on 2027-01-01, layout 8 of the mockups): the box takes 70% of the width, the games 30%.

| Compartment | What it shows |
|---|---|
| The large card above, first face: Mastery | All hiragana and katakana. Mastered letters glow in gold, letters that were right once or twice glow a little. Kanji is a number that only grows, never a percentage |
| Second face: Your games | The last 10 games as blossoms on a branch. Perfect wins, games played, wins in a row, right answers in % |
| Your words | Two lists: See again (often missed) and Know well. Above them how many words were not practiced yet |
| Your best | A compact table: game, rank, category. Two columns, because the best rank is not about that category |
| Quiet practice | Kanji drawn, words put in order, the last omikuji |

- The two faces take turns every 8 seconds. A gold line shows when. It waits while the mouse or keyboard is on it, and
  it can be paused. On phones there are three faces: Hiragana, Katakana, Games.
- **Still to come, with Karuta:** a "Practice these" button beside See again.
- **Not in the box:** hardest category, favorite game, games per form (little use), time played (feels like a race),
  streak and calendar (already in the Stats panel on Home), a rank per category (confusing).

**Suggestion**

- A kana is mastered after it was in 3 right answers. 100% is 45 basic kana: を is left out, because it is a small grammar word and hardly ever part of a vocabulary word, so 100% can be reached. A kanji counts after 3 right answers too.
- Know well: right 3 times in a row. See again: missed most in the last 30 days.
- Best category: the one with the most right answers in that game, from 5 answers on.
- The window first shows the choices (form, turns, words from), then the game, then the result.
- It closes with the X or Escape. In the middle of a game it first asks: Stop this game?
- On phones the cards come first and the stats are under them.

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

Names (suggestion, not used now): S full bloom 満開 mankai, A seven parts open 七分咲き shichibuzaki, B half open 五分咲き
gobuzaki, C three parts open 三分咲き sanbuzaki, D first blossoms 咲き始め sakihajime, E buds 蕾 tsubomi.

On the win and fail screens only the letter of the rank is shown. The branch with a flower for every turn and the flower names were
added with the ranks, and are taken out again (Sean, 2027-01-01). The stats on the Practice page keep their blossoms.

## Rules for each memory game

| Game | One turn | Status |
|---|---|---|
| Karuta | Omiyo shows a meaning. Tap its card on the mat | Decided. Suggestion: 8, 10 or 12 cards on the mat, always more than the turns |
| Shiritori | Omiyo says a word. Answer with one that starts with its last kana | Decided. A word can be used only once (decided). See Shiritori rules below |
| Matching pairs | Meanings on the left (closed), Japanese cards on the right (open), never mixed. Swapped by Sean on 2027-01-02. The question is "Which kanji was rain?", not "Where was that card?" | Decided. The Japanese cards lie open, and the meanings are turned over one by one. A meaning always comes first. A wrong pair stays on the board |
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

**Paused by Sean on 2026-12-31:** no more work on To learn until the Practice page is there. What is built stays.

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

### How Karuta moves (built on 2027-01-01)

| Moment | What happens |
|---|---|
| Start | The cards are laid on the mat one after the other |
| A new word | Comes up slowly in the question card |
| Right | Floats up with a red border and a check, goes back, slowly disappears. An empty place stays |
| Wrong | The card shakes, a sun goes out, and a dashed line breathes around the right card. That card stays on the mat |
| Win and fail | **Calm as still water (Sean):** the game fades away, a drop falls, rings spread slowly over the window, and the sign comes up out of the blur. Then the title, the sentence, the rank and the buttons, one by one. On a win petals float down. A tap shows everything at once. It also fades out |
| Less movement chosen on the device | Everything only fades |

### How Karuta works

- Files: `features/practice/karuta/` is this game. `features/practice/play/` is for all games: start screen, suns, turn dots, the end, new words, rules.
- 8, 10 or 12 cards for 5, 7 or 10 turns. Saved words are asked first. The rest are easy words from `play/addedWords.ts`, first of the same
  category, then of others. A word that is saved already is never added. Words of more than 7 letters do not fit on a card.
- Katakana has only real katakana words.
- The form is saved in the account. The turns and the category are remembered in the browser.
- Stop and Escape ask first: Stop this game? A stopped game is not saved.
- "3 new words" shows the added words that were asked, and puts the chosen ones in To learn. Play again goes back to the choices.
- Phones and tablets: two cards in a row.

### How Matching pairs moves and works (built on 2027-01-01)

- Files: `features/practice/pairs/`. The frame of every game is `play/PlayGame.svelte` (choices, game, end), its turns and lives are
  `play/turnGame.svelte.ts`, and its cards are `play/GameCard.svelte`. A new game adds only its own rules and its board.
- Calm 5, Steady 7 and Intense 10 cards on each side. One pair for each turn, so the game ends after as many turns as pairs.
- A meaning always comes first (Sean, 2027-01-02). To begin with a Japanese card would only be guessing, and would cost lives.
- Until a meaning is turned over, the Japanese letters are faded. A tap on them costs nothing: the closed cards rise a little instead.
- One meaning at a time. A black card turns over slowly and keeps a red line until a Japanese card is tapped.
- Right: both cards float up with a check and leave. Wrong: both shake, a sun goes out, the meaning turns back. The pair stays, and the
  right card is not shown.
- The result is saved for the word of the meaning that was asked.
- No two words with the same meaning are in one game, because both cards would be right. This is the same in Karuta.
- Long words are in two lines: more than 4 letters, or more than 3 in Intense.
- Phones and tablets: meanings left, Japanese right, like on a laptop. One column on each side, and two in Intense.

### How Odd one out moves and works (built on 2027-01-02)

- Files: `features/practice/odd/`. `dealLanterns.ts` chooses the words, `Lantern.svelte` is one lantern with its cues.
- Four lanterns come down from the beam one after the other, and are lit one by one. Their light breathes slowly.
- Right: the lantern comes closer, shines strongly and gets the check. Wrong: it sways, straight and never tilted, and its light goes
  out. The right one shines with a dashed line.
- After every answer the line above the lanterns says why: "あめ means rain. The others belong to Animals."
- Each turn has an odd word that was not asked before. Saved words are asked first. The result is saved for the odd word.
- The three others share a category that can be guessed: Animals, Colors, Nature, Food, Drinks, Family, Home, School, Transportation.
  Not Daily Life, Work or Travel, because nobody could guess what those words share.
- The odd word is never from a category that is close, such as a fish among food. Which ones are close is in `dealLanterns.ts`.
- A saved word in a category the player made is used only when Omiyo knows the word. Otherwise nobody could say if it belongs.
- No "Words from" here, because it plays with categories already.
- Phones and tablets: two beams with two lanterns each.

**Open: sounds.** Sean decides later (2027-01-01). Suggestion: yes, few and soft, made by code (no files and no cost), and off until the player
turns them on. They can be tried in the mockup. A sound is never the only sign of right or wrong.

## Still to decide

1. The suggestions above.
2. Are game results saved for the stats on the start page?
3. When a kana, a kanji or a word counts as mastered (see The Practice page).
4. Where Omiyo's added words come from, sorted into easy, medium and hard. Suggestion: a list we check by hand.
5. Katakana. Suggestion: only real katakana words, first the saved ones, then added ones.

## Build plan

**Suggestion**, waiting for Sean's yes. It replaces Phase 8 in the frontend plan. One game is finished first, so
Sean can play it and correct the rules before the other games are built on them.

| Phase | What Sean can see |
|---|---|
| 1. Backend: lives, turns, win, fail, rank, saved form and intensity | Nothing yet |
| 2. Practice page: the start page with all games. Games that are not ready say so. **Built** | The page |
| 3. Karuta, from start to rank. **Built** | The first real game |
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
