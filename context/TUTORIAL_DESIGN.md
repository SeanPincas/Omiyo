# Tutorial for new users

Built on 2026-12-29, straight in the real page. The words, the first question and the sentence are Sean's.

## When it starts

Only for people who start. By itself on every visit to Home, until **all three words are in the journal**
(Sean, 2026-12-31). It does not matter how they got there: the tutorial, the To learn list, the Add a word
box, or a mix, and in any writing (ねこ, ネコ and 猫 are the same word here). With two of the three it goes
on. It also ends at **100 words of any kind** (`NO_BEGINNER`), so it never bothers
someone who uses Omiyo for long and chose other words. Then the account remembers that it is over
(`tutorial_done`), also when words are deleted later. Settings has "Show the tutorial again".

**Skip** closes it for this visit, and puts the words that are not saved yet in the To learn list (Sean,
2026-12-31). Before a writing is chosen, those are the hiragana words. A word
that is in that list or in the journal already is not added again. **"Don't show again for 6 hours"** at the bottom of the dialog
keeps it away that long, in this browser (`tutorialPause.ts`). Words that are already saved count, so
it goes on with the next one.

## The steps

1. **"What do you want to learn first?"** Three buttons: Hiragana, Katakana, Kanji. No small text.
2. **"Let's get started with these 3 words, starting with:"** Then the first word appears, with 1/3 in
   the corner.
3. **The real add-word form.** The rest of Home is dimmed. A note says what to do next and glides
   beside that part. It helps less with every word: 1/3 every step, 2/3 short, 3/3 "This one is yours."
4. **"Your journal has begun"** over the Words page, with the three words.

There is a Skip button on every step until the end. After a refresh it goes on with the same word.

## The words

| Writing | 1/3 | 2/3 | 3/3 |
|---|---|---|---|
| Hiragana | ねこ cat | あい love | もち rice cake |
| Katakana | ネコ cat | ラブ (rabu) love | モチ rice cake |
| Kanji | 猫 cat | 愛 love | 餅 rice cake |

They are really saved in the journal. During the tutorial the form only offers the word of the tutorial
for its sound, so someone learning hiragana is not asked about 猫.

## Where it is in the code

| What | Where |
|---|---|
| Words, steps and notes | `features/tutorial/` |
| What is still missing in the form | `features/words/addWordStep.ts` |
| Remembering | `user_preferences.tutorial_done`, migration `0010_tutorial_done` |
| Tests | `tests/tutorial.e2e.ts` |
