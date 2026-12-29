import { expect, test } from 'vitest';
import { fitsOneRow, longestPart, rowWidth } from './wordSize.ts';

test('only the longest word of a meaning counts', () => {
	expect(longestPart('word, language')).toBe(8);
});

test('three kana fit beside their sound, a longer word does not', () => {
	expect(fitsOneRow(rowWidth('さかな', 'sakana'))).toBe(true);
	expect(fitsOneRow(rowWidth('しゃしん', 'shashin'))).toBe(false);
});
