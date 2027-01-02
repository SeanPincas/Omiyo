// The first three words of a new user, chosen by Sean: cat, love and mochi. Each in the writing the
// user wants to learn first.

import { kanaToRomaji } from '#lib/japanese/kana.ts';
import { soundIn } from '#lib/features/words/newWord.ts';
import { finderFor } from '#lib/features/words/sampleWords.ts';
import type { KnownWord, WordFinder } from '#lib/features/words/wordFinder.ts';
import { writingOf, type Writings } from '#lib/features/words/wordText.ts';
import type { Writing } from '#lib/features/words/writing.ts';
import type { Category, NewToLearnWord, Word } from '#lib/types/backend.ts';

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

/** Whether one of the three is there, in any writing: ねこ, ネコ and 猫 are all the first word. */
const isThere = (place: number, words: Writings[]) =>
	Object.values(tutorialWords).some((three) =>
		words.some((word) => writingOf(word) === three[place].written)
	);

/** All three are in the journal, from the tutorial or from the To learn list. */
export const allLearned = (journal: Writings[]) =>
	tutorialWords.hiragana.every((_, place) => isThere(place, journal));

/** With this many words, of any kind, someone is no beginner any more. */
export const NO_BEGINNER = 100;

/** Nothing is left to show: all three are learned, or they have many words of their own. */
export const needsNoTutorial = (journal: Writings[], total: number) =>
	total >= NO_BEGINNER || allLearned(journal);

/** The words for the To learn list: those that are not in the journal or in that list yet */
export const wordsForLater = (
	words: TutorialWord[],
	known: Writings[],
	categories: Category[]
): NewToLearnWord[] =>
	words
		.filter((_, place) => !isThere(place, known))
		.map(({ written, kana, meaning, category }) => ({
			...soundIn(kana),
			kanji: written === kana ? null : written,
			meaning,
			category_id: categories.find(({ name }) => name === category)?.id ?? null
		}));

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
