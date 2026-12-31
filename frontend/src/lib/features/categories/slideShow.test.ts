import { expect, it } from 'vitest';
import { pageOf } from './slideShow.svelte.ts';

it.each([
	[0, 17, 0],
	[1, 17, 7],
	[2, 17, 10],
	[0, 3, 0]
])('page %i of %i categories starts at %i', (page, total, from) => {
	expect(pageOf(page, total)[0]).toBe(from);
});
