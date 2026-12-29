import { describe, expect, it } from 'vitest';
import { knownWords } from '#lib/features/words/sampleWords.ts';
import type { Word } from '#lib/types/backend.ts';
import { finderWith, placeIn, tutorialWords } from './tutorialWords.ts';

const saved = (kanji: string | null, hiragana: string | null, katakana: string | null = null) =>
	({ kanji, hiragana, katakana }) as Word;

describe('the words of the tutorial', () => {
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
