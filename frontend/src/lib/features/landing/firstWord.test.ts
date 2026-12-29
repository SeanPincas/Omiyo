import { describe, expect, it } from 'vitest';
import { inWriting, type Writing } from '#lib/features/words/writing.ts';
import { ownWords, problemWith, samples, shortened } from './firstWord.ts';

const written = (typed: string, writing: Writing) =>
	ownWords(typed, writing).map((word) => word.written);

it.each([
	'',
	'やま',
	'コーヒー',
	'しゃしn',
	...Object.values(samples)
		.flat()
		.map(({ kana }) => kana)
])('accepts "%s"', (text) => {
	expect(problemWith(text)).toBeUndefined();
});

it.each(['山', '食べる', 'やま！'])('asks for kana when it gets %s', (text) => {
	expect(problemWith(text)).toBe('Kana only, please.');
});

it('writes what is typed in the chosen writing', () => {
	expect(inWriting('トリ', 'hiragana')).toBe('とり');
	expect(inWriting('とり', 'katakana')).toBe('トリ');
	expect(inWriting('コーヒー', 'hiragana')).toBe('こーひー');
	expect(inWriting('とr', 'katakana')).toBe('トr');
	expect(inWriting('トリ', 'kanji')).toBe('トリ');
});

describe('the visitor’s own word', () => {
	it('is what was typed, in kana', () => {
		expect(written('すし', 'hiragana')).toEqual(['すし']);
		expect(written('すsh', 'hiragana')).toEqual(['す']);
		expect(written('トリ', 'katakana')).toEqual(['トリ']);
	});

	it('is the kanji for that sound, from hiragana or katakana', () => {
		expect(written('とり', 'kanji')).toEqual(['鳥']);
		expect(written('トリ', 'kanji')).toEqual(['鳥']);
		expect(written('はし', 'kanji')).toEqual(['橋', '箸', '端']);
		expect(written('ほn', 'kanji')).toEqual(['本']);
	});

	it('is missing when there is nothing to offer', () => {
		for (const typed of ['', ' ', 's', '山', 'やま！'])
			expect(written(typed, 'hiragana')).toEqual([]);
		expect(written('ぬぬぬ', 'kanji')).toEqual([]);
	});

	it('is cut on its button when it is long', () => {
		const long = { written: 'ありがとうございます', kana: 'ありがとうございます' };
		expect(shortened(long)).toEqual({ text: 'ありがとうござ…', sound: 'arigatougoza…' });
		expect(shortened(samples.kanji[0])).toEqual({ text: '山', sound: 'yama' });
	});
});
