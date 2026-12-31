import { expect, it } from 'vitest';
import { pageNumbers } from './pageNumbers.ts';

it.each([
	[1, 1, '1'],
	[2, 3, '1 2 3'],
	[1, 9, '1 2 3 4 … 9'],
	[3, 9, '1 2 3 4 … 9'],
	[5, 9, '1 … 4 5 6 … 9'],
	[9, 9, '1 … 6 7 8 9']
])('page %i of %i shows %s', (page, last, shown) => {
	expect(pageNumbers(page, last).join(' ')).toBe(shown);
});
