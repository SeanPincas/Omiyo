import { describe, expect, it } from 'vitest';
import { brokenStripsAt, stripsAt } from './ripple.ts';

const part = { from: 40, to: 140, boat: 133 };

describe('the ripple', () => {
	it('covers the reflection with no gaps, in strips as thin as the boat has', () => {
		const strips = stripsAt(3, part);
		expect(strips[0].top).toBe(40);
		strips.forEach(({ top, height }, index) => {
			expect(top + height).toBe(strips[index + 1]?.top ?? 140);
			expect(height).toBeLessThanOrEqual(3);
		});
	});

	it('sways as far as the boat does, and more at the far end', () => {
		const widest = (strip: number) =>
			Math.max(
				...Array.from({ length: 200 }, (_, moment) =>
					Math.abs(stripsAt(moment * 0.05, part)[strip].aside)
				)
			);
		const last = stripsAt(0, part).length - 1;
		expect(widest(0)).toBeCloseTo(0.0035 * 133, 1);
		expect(widest(last)).toBeCloseTo(0.0275 * 133, 0);
	});

	it('starts at the lower end when the picture is turned over', () => {
		const usual = stripsAt(1, part).map(({ aside }) => aside);
		const turned = stripsAt(1, { ...part, upsideDown: true }).map(({ aside }) => aside);
		expect(turned).toEqual(usual.toReversed());
	});
});

it('breaks a flat reflection into strokes, with openings that travel and never all at once', () => {
	const shown = (seconds: number) => brokenStripsAt(seconds, part).map((strip) => strip.shown);
	for (const seconds of [0, 1, 2, 3, 7, 40]) {
		expect(Math.min(...shown(seconds))).toBeLessThan(0.4);
		expect(Math.max(...shown(seconds))).toBe(1);
	}
	expect(shown(0)).not.toEqual(shown(1));
});
