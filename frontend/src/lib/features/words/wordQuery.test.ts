import { describe, expect, it } from 'vitest';
import { queryAddress, readQuery } from './wordQuery.ts';

const read = (address: string) => readQuery(new URLSearchParams(address));

describe('the address of the Words page', () => {
	it('shows the newest words when it says nothing', () => {
		expect(read('')).toEqual({ search: '', category: undefined, sort: 'newest', page: 1 });
	});

	it('ignores what makes no sense', () => {
		expect(read('sort=best&page=-2&category=abc')).toEqual(read(''));
		expect(read('page=1.5&category=99999999999')).toEqual(read(''));
	});

	it('comes back the same after reading and writing', () => {
		const query = read('search=いぬ&category=4&sort=oldest&page=3');
		expect(readQuery(new URLSearchParams(queryAddress(query, { page: 3 })))).toEqual(query);
	});

	it('knows the orders of the columns', () => {
		for (const sort of ['kanji', 'kana', 'sound', 'alphabetical', 'kanji-backwards'])
			expect(read(`sort=${sort}`).sort).toBe(sort);
	});

	it('starts at the first page after another choice', () => {
		const query = read('category=4&page=3');
		expect(queryAddress(query, { sort: 'oldest' })).toBe('?category=4&sort=oldest');
		expect(queryAddress(query, { category: undefined })).toBe('');
		expect(queryAddress(query, { page: 4 })).toBe('?category=4&page=4');
	});
});
