import { describe, expect, it } from 'vitest';
import { knownWords } from '#lib/features/words/sampleWords.ts';
import type { Category, Word } from '#lib/types/backend.ts';
import {
	finderWith,
	allLearned,
	needsNoTutorial,
	placeIn,
	tutorialWords,
	wordsForLater
} from './tutorialWords.ts';

const saved = (kanji: string | null, hiragana: string | null, katakana: string | null = null) =>
	({ kanji, hiragana, katakana }) as Word;

describe('the words of the tutorial', () => {
	it('that are not saved yet wait for later, in a category that is still there', () => {
		const animals = [{ id: 7, name: 'Animals' }] as Category[];
		const later = wordsForLater(tutorialWords.katakana, [saved(null, null, 'ラブ')], animals);
		expect(later).toEqual([
			{ kanji: null, hiragana: null, katakana: 'ネコ', meaning: 'cat', category_id: 7 },
			{ kanji: null, hiragana: null, katakana: 'モチ', meaning: 'rice cake', category_id: null }
		]);
	});

	it('are learned when all three are in the journal, in any writing', () => {
		const two = [saved('猫', 'ねこ'), saved(null, 'あい')];
		expect(allLearned(two)).toBe(false);
		expect(allLearned([...two, saved(null, null, 'モチ')])).toBe(true);
	});

	it('are not needed any more with 100 other words', () => {
		expect(needsNoTutorial([saved('犬', 'いぬ')], 99)).toBe(false);
		expect(needsNoTutorial([saved('犬', 'いぬ')], 100)).toBe(true);
	});

	it('wait only once, also after another writing is chosen', () => {
		const later = wordsForLater(tutorialWords.kanji, [saved(null, 'ねこ')], []);
		expect(later.map(({ kanji }) => kanji)).toEqual(['愛', '餅']);
	});

	it('are typed the same way in every writing, except love', () => {
		const typed = Object.values(tutorialWords).map((words) => words.map(({ romaji }) => romaji));
		expect(typed).toEqual([
			['neko', 'ai', 'mochi'],
			['neko', 'rabu', 'mochi'],
			['neko', 'ai', 'mochi']
		]);
	});

	it('go on after the ones that are saved', () => {
		const { kanji, hiragana } = tutorialWords;
		expect(placeIn(kanji, [])).toBe(0);
		expect(placeIn(kanji, [saved('猫', 'ねこ')])).toBe(1);
		expect(placeIn(hiragana, [saved('猫', 'ねこ')])).toBe(0);
		expect(
			placeIn(
				hiragana,
				['ねこ', 'あい', 'もち'].map((kana) => saved(null, kana))
			)
		).toBe(3);
	});

	it('are the only choice for their sound', async () => {
		const finder = finderWith(tutorialWords.katakana[0], knownWords);
		expect((await finder.bySound('ねこ')).map(({ written }) => written)).toEqual(['ネコ']);
		expect((await finder.bySound('いぬ')).map(({ written }) => written)).toEqual(['犬']);
	});
});
