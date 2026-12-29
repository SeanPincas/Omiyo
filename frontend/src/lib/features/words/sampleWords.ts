// A few words to try the add-word form with, until the dictionary is built.

import { kanaToRomaji } from '#lib/japanese/kana.ts';
import { commonWords } from './commonWords.ts';
import type { KnownWord, WordFinder } from './wordFinder.ts';

const words: KnownWord[] = [
	{ written: '橋', kana: 'はし', meaning: 'bridge' },
	{ written: '箸', kana: 'はし', meaning: 'chopsticks' },
	{ written: '端', kana: 'はし', meaning: 'edge, end' },
	{ written: '雨', kana: 'あめ', meaning: 'rain' },
	{ written: '飴', kana: 'あめ', meaning: 'candy' },
	{
		written: '食べる',
		kana: 'たべる',
		meaning: 'to eat',
		readings: [
			{ text: '食', kana: 'た' },
			{ text: 'べ', kana: 'べ' },
			{ text: 'る', kana: 'る' }
		]
	},
	{
		written: '写真',
		kana: 'しゃしん',
		meaning: 'photograph',
		readings: [
			{ text: '写', kana: 'しゃ' },
			{ text: '真', kana: 'しん' }
		]
	},
	{
		written: '学校',
		kana: 'がっこう',
		meaning: 'school',
		readings: [
			{ text: '学', kana: 'がっ' },
			{ text: '校', kana: 'こう' }
		]
	},
	{ written: '大人', kana: 'おとな', meaning: 'adult' },
	{ written: '志', kana: 'こころざし', meaning: 'ambition' },
	{ written: 'すごい', kana: 'すごい', meaning: 'amazing' },
	{ written: 'コーヒー', kana: 'コーヒー', meaning: 'coffee' }
];

export function finderFor(words: KnownWord[]): WordFinder {
	return {
		// Compared as romaji, so "koohii" also finds コーヒー.
		bySound(kana) {
			const romaji = kanaToRomaji(kana);
			return Promise.resolve(words.filter((word) => kanaToRomaji(word.kana) === romaji));
		},
		byWriting(written) {
			return Promise.resolve(words.filter((word) => word.written === written));
		}
	};
}

export const sampleWords = finderFor(words);

/** For real users: the same words and all common ones. */
export const allKnownWords: KnownWord[] = [
	...words,
	...commonWords.filter(({ written }) => words.every((word) => word.written !== written))
];

export const knownWords = finderFor(allKnownWords);
