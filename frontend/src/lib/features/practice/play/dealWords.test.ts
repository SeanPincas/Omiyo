import { describe, expect, it, test } from 'vitest';
import { kanaToRomaji } from '#lib/japanese/kana.ts';
import { hasKanji } from '#lib/japanese/scripts.ts';
import type { Category, Word } from '#lib/types/backend.ts';
import { writings, writingUsed } from '../../words/writing.ts';
import { addedWords } from './addedWords.ts';
import { dealWords, savedFor } from './dealWords.ts';

const word = (id: number, kanji: string | null, kana: string, meaning: string, category = 1) =>
	({
		id,
		category_id: category,
		kanji,
		hiragana: writingUsed(kana) === 'hiragana' ? kana : null,
		katakana: writingUsed(kana) === 'katakana' ? kana : null,
		meaning
	}) as Word;
const categories = [
	{ id: 1, name: 'Colors' },
	{ id: 2, name: 'Animals' },
	{ id: 3, name: 'My own' }
] as Category[];
const words = [
	word(1, '赤', 'あか', 'red'),
	word(2, null, 'あか', 'red'),
	word(3, '青', 'あお', 'blue'),
	word(4, null, 'コーヒー', 'coffee', 3),
	word(5, '猫', 'ねこ', 'cat', 2),
	word(6, '自動販売機', 'じどうはんばいき', 'vending machine', 3)
];

describe('savedFor', () => {
	const written = (form: 'hiragana' | 'katakana' | 'kanji', categoryId?: number) =>
		savedFor({ words, categories, form, categoryId }).map((word) => word.written);

	it('shows each word in the form that is played, and each writing once', () => {
		expect(written('hiragana')).toEqual(['あか', 'あお', 'ねこ']);
		expect(written('katakana')).toEqual(['コーヒー']);
		expect(written('kanji')).toEqual(['赤', '青', '猫', '自動販売機']);
	});

	it('keeps to the category', () => {
		expect(written('kanji', 2)).toEqual(['猫']);
	});
});

describe('dealWords', () => {
	it.each(writings.map(({ value }) => value))('always fills a game in %s', (form) => {
		for (const categoryId of [undefined, 1, 2, 3])
			for (const [count, turns] of [
				[8, 5],
				[10, 7],
				[12, 10]
			]) {
				const { cards, asked } = dealWords({ words, categories, form, categoryId }, count, turns);
				expect(new Set(cards.map(({ written }) => written)).size).toBe(count);
				expect(asked).toHaveLength(turns);
				expect(asked.every((word) => cards.includes(word))).toBe(true);
			}
	});

	it('asks every saved word that fits, and adds the rest from the same category', () => {
		const { cards, asked } = dealWords(
			{ words, categories, form: 'hiragana', categoryId: 2 },
			8,
			5
		);
		expect(asked.some(({ id }) => id === 5)).toBe(true);
		const added = cards.filter(({ added }) => added);
		expect(added).toHaveLength(7);
		expect(added.every(({ added }) => added?.category_id === 2)).toBe(true);
	});

	it('has every meaning once, because both cards would be right', () => {
		const same = [...words, word(7, null, 'にゃんこ', 'Cat', 2)];
		for (let time = 0; time < 30; time += 1) {
			const { cards } = dealWords({ words: same, categories, form: 'hiragana' }, 12, 10);
			expect(new Set(cards.map(({ meaning }) => meaning.toLowerCase())).size).toBe(12);
		}
	});

	it('never adds a word that is saved already', () => {
		for (let time = 0; time < 30; time += 1) {
			const { cards } = dealWords({ words, categories, form: 'kanji' }, 12, 10);
			expect(cards.filter(({ written }) => written === '猫')).toHaveLength(1);
			expect(cards.filter(({ added }) => added?.kanji === '赤')).toHaveLength(0);
		}
	});
});

test('the added words are written the way they say', () => {
	for (const { kanji, kana, meaning } of addedWords) {
		expect(kanaToRomaji(kana)).toMatch(/^[a-z']+$/);
		expect(meaning).toMatch(/^[a-z' ]+$/);
		expect(writingUsed(kana)).toBe(kanji ? 'hiragana' : 'katakana');
		if (kanji) expect(hasKanji(kanji)).toBe(true);
	}
	expect(new Set(addedWords.map(({ kanji, kana }) => kanji ?? kana)).size).toBe(addedWords.length);
});
