// What to show of a saved word.

import type { Word } from '#lib/types/backend.ts';

type Writings = Pick<Word, 'kanji' | 'hiragana' | 'katakana'>;

/** How it is written: the kanji, or the kana when it has none. */
export const writingOf = (word: Writings) => word.kanji ?? kanaOf(word);

/** How it sounds, in kana. */
export const kanaOf = (word: Writings) => word.hiragana ?? word.katakana ?? '';
