import { describe, expect, it } from 'vitest';
import { jumpToLetter, moveInList } from './listKeys.ts';

describe('moveInList', () => {
	it.each([
		['ArrowDown', 0, 1],
		['ArrowDown', 2, 0],
		['ArrowUp', 0, 2],
		['a', 0, undefined]
	])('%s from %i goes to %s', (key, from, to) => {
		expect(moveInList(key, from, 3)).toBe(to);
	});

	it('does nothing in an empty list', () => {
		expect(moveInList('ArrowDown', 0, 0)).toBeUndefined();
	});
});

it('jumpToLetter finds the next match and goes around', () => {
	const texts = ['Animals', 'Culture', 'Colors'];
	expect(jumpToLetter('c', 0, texts)).toBe(1);
	expect(jumpToLetter('c', 1, texts)).toBe(2);
	expect(jumpToLetter('a', 2, texts)).toBe(0);
	expect(jumpToLetter('z', 0, texts)).toBeUndefined();
});
