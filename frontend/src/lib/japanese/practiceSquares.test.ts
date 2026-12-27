import { describe, expect, it } from 'vitest';
import {
	kanaLabels,
	kanjiLabels,
	labelsFit,
	scrollToCursor,
	squaresBehind
} from './practiceSquares.ts';

describe('squaresBehind', () => {
	it.each([
		['はし', [1, 1]],
		['', []],
		['はsh', [1, 1]],
		['はs', [1, 1]],
		['dっっf', [0.5, 1, 1, 1]],
		['Tシャツ', [0.5, 1, 1, 1]]
	])('gives every character of "%s" its own place', (text, squares) => {
		expect(squaresBehind(text)).toEqual(squares);
	});
});

describe('scrollToCursor', () => {
	const long = 'あ'.repeat(20);

	it('stays still while the cursor is in view', () => {
		expect(scrollToCursor('ああ', 0, 400)).toBe(0);
		expect(scrollToCursor('あ'.repeat(10), 300, 400)).toBe(300);
	});

	it('follows the cursor to the end and back to the start', () => {
		expect(scrollToCursor(long, 0, 400)).toBe(20 * 56 + 56 - 400);
		expect(scrollToCursor('', 700, 400)).toBe(0);
	});
});

describe('labels', () => {
	const photo = [
		{ text: '写', kana: 'しゃ' },
		{ text: '真', kana: 'しん' }
	];

	it('puts one sound under the characters that make it', () => {
		expect(kanaLabels('しゃし', 'both')).toEqual([
			{ squares: 2, kana: '', romaji: 'sha' },
			{ squares: 1, kana: '', romaji: 'shi' }
		]);
	});

	it('does not repeat kana under kana, or letters under letters', () => {
		expect(kanaLabels('しゃし', 'kana')).toEqual([]);
		expect(kanaLabels('s', 'both')[0].romaji).toBe('');
	});

	it('gives a letter half a square', () => {
		expect(kanaLabels('がd', 'romaji').map((label) => label.squares)).toEqual([1, 0.5]);
	});

	it.each([
		['kana', 'しゃ', ''],
		['romaji', '', 'sha'],
		['both', 'しゃ', 'sha']
	] as const)('shows %s under kanji', (choice, kana, romaji) => {
		expect(kanjiLabels(photo, choice)[0]).toEqual({ squares: 1, kana, romaji });
	});

	it('gives a small っ the letter of the next kanji', () => {
		const school = [
			{ text: '学', kana: 'がっ' },
			{ text: '校', kana: 'こう' }
		];
		expect(kanjiLabels(school, 'romaji').map((label) => label.romaji)).toEqual(['gak', 'kou']);
	});

	it('notices a sound that is too long for its square', () => {
		expect(labelsFit(kanjiLabels(photo, 'both'))).toBe(true);
		const long = [{ text: '志', kana: 'こころざし' }];
		expect(labelsFit(kanjiLabels(long, 'both'))).toBe(false);
	});
});
