import { expect, test } from 'vitest';
import { halfItemHeight } from './scrollingList.ts';

const items = Array.from({ length: 10 }, (_, place) => ({ top: place * 30, height: 30 }));

test('the last item in sight is cut in half', () => {
	expect(halfItemHeight(items, 200)).toBe(195);
	expect(halfItemHeight(items, 194)).toBe(165);
});

test('only so many items are whole, also with more room', () => {
	expect(halfItemHeight(items, 290, 5)).toBe(165);
	expect(halfItemHeight(items, 400, 5)).toBe(165);
	expect(halfItemHeight(items, 100, 5)).toBe(75);
	expect(halfItemHeight(items, 400, 10)).toBeUndefined();
});

test('a list that fits keeps its height', () => {
	expect(halfItemHeight(items, 300)).toBeUndefined();
	expect(halfItemHeight([], 100)).toBeUndefined();
});
