import { describe, expect, test } from 'vitest';
import { cloudAt } from './cloudLife.ts';
import * as skies from './skies.ts';

const place = (seed: number) => ({ x: 0, y: 0, size: 1, seed });
/** Many forms of many clouds, four times a second for three minutes */
const moments = [1, 2, 3, 4, 5, 6, 7, 8].flatMap((seed) =>
	Array.from({ length: 720 }, (_, step) => cloudAt(place(seed), step / 4))
);

describe('a cloud', () => {
	test('never falls apart: every neck stands inside a bar above and a bar below', () => {
		for (const { rows, necks } of moments)
			necks.forEach((row, index) => {
				for (const [from, to] of row)
					for (const bars of [rows[index], rows[index + 1]])
						expect(bars.some((bar) => bar[0] + 9.4 <= from && to <= bar[1] - 9.4)).toBe(true);
			});
	});

	test('has a neck for every bar', () => {
		for (const { rows, necks } of moments)
			rows.forEach((bars, index) => {
				const near = [...(necks[index - 1] ?? []), ...(necks[index] ?? [])];
				for (const [from, to] of bars)
					expect(near.some((neck) => neck[0] >= from && neck[1] <= to)).toBe(true);
			});
	});

	test('changes its form from life to life, and parts sometimes', () => {
		expect(new Set(moments.map(({ rows }) => rows.length)).size).toBeGreaterThan(1);
		expect(moments.some(({ rows }) => rows.some((bars) => bars.length === 2))).toBe(true);
	});

	test('melts away and comes back, and is there when the page opens', () => {
		const shown = moments.slice(0, 720).map((cloud) => cloud.shown);
		expect(Math.min(...shown)).toBe(0);
		expect(Math.max(...shown)).toBe(1);
		for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9]) expect(cloudAt(place(seed), 0).shown).toBe(1);
	});

	test('is never alone in melting away: a sky with more clouds is never empty', () => {
		for (const { clouds } of Object.values(skies)) {
			if (clouds.length < 2) continue;
			for (let seconds = 0; seconds < 120; seconds += 0.5)
				expect(Math.max(...clouds.map((cloud) => cloudAt(cloud, seconds).shown))).toBeGreaterThan(
					0.45
				);
		}
	});

	test('flows without jumps', () => {
		for (const seed of [1, 2, 3, 4, 5, 6])
			for (let step = 0; step < 900; step++) {
				const [before, after] = [step, step + 1].map((at) => cloudAt(place(seed), at / 30));
				if (!before.shown || !after.shown) continue; // A new form may start only while it is gone
				before.rows.flat(2).forEach((end, index) => {
					expect(Math.abs(end - after.rows.flat(2)[index])).toBeLessThan(2.5);
				});
			}
	});
});
