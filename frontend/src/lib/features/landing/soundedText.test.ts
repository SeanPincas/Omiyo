import { describe, expect, it } from 'vitest';
import { sampleEntries } from './sampleEntries.ts';
import { dashShift, plainText, soundColumns } from './soundedText.ts';

describe('soundColumns', () => {
	it('puts one sound under each kana', () => {
		expect(soundColumns([{ text: 'いぬ' }])).toEqual([
			{ text: 'い', sound: 'i' },
			{ text: 'ぬ', sound: 'nu' }
		]);
	});

	it('puts all the sounds of a kanji under it', () => {
		expect(soundColumns([{ text: '好', kana: 'す' }, { text: 'き' }])).toEqual([
			{ text: '好', reading: 'す', sound: 'su' },
			{ text: 'き', sound: 'ki' }
		]);
		expect(soundColumns([{ text: '犬', kana: 'いぬ' }])).toEqual([
			{ text: '犬', reading: 'いぬ', sound: 'i - nu' }
		]);
	});

	it('gives a sound-changing kana no reading of its own', () => {
		expect(soundColumns([{ text: 'は', kana: 'わ' }])).toEqual([{ text: 'は', sound: 'wa' }]);
	});

	it('leaves a full stop without a sound', () => {
		expect(soundColumns([{ text: '。' }])).toEqual([{ text: '。', sound: '' }]);
	});
});

it('every sample sentence uses its word, and every kanji in it has a sound', () => {
	for (const { kanji, hiragana, example } of sampleEntries) {
		expect(plainText(example)).toContain(kanji);
		expect(example.flat()).toContainEqual({ text: kanji, kana: hiragana });
		for (const { sound } of example.flatMap(soundColumns)) expect(sound).toMatch(/^[a-z' -]*$/);
	}
});

it('moves the dash toward the thinner sound', () => {
	const i = { text: 'い', sound: 'i' };
	const nu = { text: 'ぬ', sound: 'nu' };
	expect(dashShift(i, nu)).toBeLessThan(0);
	expect(dashShift(nu, i)).toBeGreaterThan(0);
	expect(dashShift(nu, nu)).toBe(0);
});
