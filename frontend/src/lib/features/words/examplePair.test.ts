import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ExamplePair } from './examplePair.svelte.ts';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const pause = () => vi.advanceTimersByTimeAsync(700);
const make = () => new ExamplePair((text, from) => Promise.resolve(`${text} from ${from}`));

describe('an example and its translation', () => {
	it('fills in the other side, both ways', async () => {
		const pair = make();
		pair.japanese = '白い';
		await pause();
		expect([pair.english, pair.translated]).toEqual(['白い from ja', 'english']);

		const other = make();
		other.english = 'white';
		await pause();
		expect(other.japanese).toBe('white from en');
	});

	it('follows while the first side is typed', async () => {
		const pair = make();
		pair.japanese = '白';
		await pause();
		pair.japanese = '白い';
		await pause();
		expect(pair.english).toBe('白い from ja');
		pair.japanese = '';
		expect(pair.english).toBe('');
	});

	it('never replaces what the user wrote', async () => {
		const pair = make();
		pair.japanese = '白い';
		await pause();
		pair.english = 'My own words';
		pair.japanese = '白いねこ';
		await pause();
		expect([pair.english, pair.translated]).toEqual(['My own words', undefined]);
	});

	it('stays empty without a translator', async () => {
		const pair = new ExamplePair(() => Promise.resolve(undefined));
		pair.japanese = '白い';
		await pause();
		expect(pair.english).toBe('');
	});
});
