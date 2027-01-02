import { describe, expect, it } from 'vitest';
import type { Word } from '#lib/types/backend.ts';
import { dayAdded, dayOf, groupWords } from './wordGroups.ts';

const word = (meaning: string, created_at = '2026-12-29T03:00:00Z') =>
	({ meaning, created_at }) as Word;
const names = (words: Word[], sort: 'newest' | 'alphabetical', zone = 'UTC') =>
	groupWords(words, sort, '2026-12-29', zone).map(({ name, words }) => `${name} ${words.length}`);

describe('groups of words', () => {
	it('are today, this week and then the months', () => {
		const words = [
			word('a'),
			word('b', '2026-12-28T10:00:00Z'),
			word('c', '2026-12-23T10:00:00Z'),
			word('d', '2026-12-22T10:00:00Z'),
			word('e', '2026-11-02T10:00:00Z')
		];
		expect(names(words, 'newest')).toEqual([
			'Today 1',
			'This week 2',
			'December 2026 1',
			'November 2026 1'
		]);
	});

	it('follow the clock where the user is', () => {
		// Already the 29th in Manila
		const late = word('a', '2026-12-28T17:00:00Z');
		expect(names([late], 'newest', 'Asia/Manila')).toEqual(['Today 1']);
		expect(names([late], 'newest', 'UTC')).toEqual(['This week 1']);
		expect(dayOf('2026-12-28T17:00:00Z', 'Asia/Manila')).toBe('2026-12-29');
	});

	it('are the first letters from A to Z', () => {
		const words = [word('apple'), word('Animal'), word('bridge'), word('3 people')];
		expect(names(words, 'alphabetical')).toEqual(['A 2', 'B 1', 'Other 1']);
	});
});

describe('the day in the table', () => {
	it.each([
		['2026-12-29T03:00:00Z', 'Today'],
		['2026-12-28T03:00:00Z', 'Yesterday'],
		['2026-12-23T03:00:00Z', 'Dec 23'],
		['2025-12-23T03:00:00Z', 'Dec 23, 2025']
	])('%s is %s', (created, shown) => {
		expect(dayAdded(word('a', created), '2026-12-29', 'UTC')).toBe(shown);
	});
});

it('groups by the first kana or the first letter of the sound', () => {
	const kana = (kanji: string | null, hiragana: string) =>
		({ ...word(hiragana, '2026-12-29T03:00:00Z'), kanji, hiragana, katakana: null }) as Word;
	const names = (sort: 'kana' | 'sound' | 'kanji') =>
		groupWords([kana('雨', 'あめ'), kana(null, 'うえ')], sort, '2026-12-29', 'UTC').map(
			({ name }) => name
		);
	expect(names('kana')).toEqual(['あ', 'う']);
	expect(names('sound')).toEqual(['A', 'U']);
	expect(names('kanji')).toEqual(['あ', 'Without kanji']);
});
