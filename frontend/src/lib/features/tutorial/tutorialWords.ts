// The first three words of a new user, chosen by Sean: cat, love and mochi. Each in the writing the
// user wants to learn first.

import { kanaToRomaji } from '#lib/japanese/kana.ts';
import { finderFor } from '#lib/features/words/sampleWords.ts';
import type { KnownWord, WordFinder } from '#lib/features/words/wordFinder.ts';
import { writingOf } from '#lib/features/words/wordText.ts';
import type { Writing } from '#lib/features/words/writing.ts';
import type { Word } from '#lib/types/backend.ts';

export interface TutorialWord extends KnownWord {
	/** What to type */
	romaji: string;
	/** A ready-made category that fits */
	category: string;
}

const word = (written: string, kana: string, meaning: string, category: string): TutorialWord => ({
	written,
	kana,
	meaning,
	category,
	romaji: kanaToRomaji(kana)
});

export const tutorialWords: Record<Writing, TutorialWord[]> = {
	hiragana: [
		word('ねこ', 'ねこ', 'cat', 'Animals'),
		word('あい', 'あい', 'love', 'Family'),
		word('もち', 'もち', 'rice cake', 'Food')
	],
	katakana: [
		word('ネコ', 'ネコ', 'cat', 'Animals'),
		word('ラブ', 'ラブ', 'love', 'Family'),
		word('モチ', 'モチ', 'rice cake', 'Food')
	],
	kanji: [
		word('猫', 'ねこ', 'cat', 'Animals'),
		word('愛', 'あい', 'love', 'Family'),
		word('餅', 'もち', 'rice cake', 'Food')
	]
};

/** The first of the three that is not saved yet: 0, 1, 2, or 3 when all are. */
export function placeIn(words: TutorialWord[], saved: Word[]): number {
	const place = words.findIndex(
		({ written }) => !saved.some((word) => writingOf(word) === written)
	);
	return place < 0 ? words.length : place;
}

/** Only offers the word of the tutorial for its sound, so ねこ does not also ask about 猫. */
export function finderWith(word: TutorialWord, others: WordFinder): WordFinder {
	const only = finderFor([word]);
	return {
		async bySound(kana) {
			const found = await only.bySound(kana);
			return found.length ? found : others.bySound(kana);
		},
		byWriting: (written) => others.byWriting(written)
	};
}
