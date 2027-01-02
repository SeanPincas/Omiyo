import { describe, expect, it } from 'vitest';
import type { Category, Word } from '#lib/types/backend.ts';
import { writings } from '../../words/writing.ts';
import { dealLanterns } from './dealLanterns.ts';

const categories = [
	{ id: 1, name: 'Food' },
	{ id: 2, name: 'Animals' },
	{ id: 3, name: 'My own' }
] as Category[];
const word = (id: number, kanji: string, hiragana: string, meaning: string, category_id: number) =>
	({ id, kanji, hiragana, katakana: null, meaning, category_id }) as Word;
const words = [
	word(1, '魚', 'さかな', 'fish', 1),
	word(2, '猫', 'ねこ', 'Cat', 3),
	word(3, '夢', 'ゆめ', 'dream', 3)
];

describe('dealLanterns', () => {
	it.each(writings.map(({ value }) => value))('always has enough turns in %s', (form) => {
		for (let time = 0; time < 40; time += 1) {
			const dealt = dealLanterns({ words, categories, form }, 10);
			expect(dealt).toHaveLength(10);
			expect(new Set(dealt.map(({ odd }) => odd.written)).size).toBe(10);
			for (const { words, odd } of dealt) {
				expect(words).toHaveLength(4);
				expect(words).toContain(odd);
				expect(new Set(words.map(({ meaning }) => meaning.toLowerCase())).size).toBe(4);
			}
		}
	});

	it('never has an odd one that could belong too', () => {
		for (let time = 0; time < 100; time += 1)
			for (const { odd, category } of dealLanterns({ words, categories, form: 'kanji' }, 10)) {
				expect(odd.category).not.toBe(category);
				// Saved as food, but it is an animal too
				if (odd.id === 1) expect(['Food', 'Animals', 'Drinks', 'Nature']).not.toContain(category);
				// Only Omiyo's list knows that it is an animal
				if (odd.id === 2) expect(category).not.toBe('Animals');
			}
	});

	it('asks the saved words first, but not one it knows nothing about', () => {
		for (let time = 0; time < 30; time += 1) {
			const asked = dealLanterns({ words, categories, form: 'hiragana' }, 5).map(
				({ odd }) => odd.id
			);
			expect(asked).toEqual(expect.arrayContaining([1, 2]));
			expect(asked).not.toContain(3);
		}
	});
});
