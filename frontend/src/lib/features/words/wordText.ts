// What to show of a saved word.

import type { Word } from '#lib/types/backend.ts';

export type Writings = Pick<Word, 'kanji' | 'hiragana' | 'katakana'>;

/** How it is written: the kanji, or the kana when it has none. */
export const writingOf = (word: Writings) => word.kanji ?? kanaOf(word);

/** How it sounds, in kana. */
export const kanaOf = (word: Writings) => word.hiragana ?? word.katakana ?? '';

/** Something the user wrote to remember it by */
export const hasNotes = (word: Word) =>
	!!(word.notes || word.example_sentence || word.example_meaning);

/** Too long for half of a phone: it gets a card as wide as the screen. */
export const isLong = (word: Word) =>
	writingOf(word).length > 3 || kanaOf(word).length > 6 || word.meaning.length > 16;
