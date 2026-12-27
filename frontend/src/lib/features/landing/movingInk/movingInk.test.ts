import { describe, expect, it } from 'vitest';
import { ending, valley } from './mountains.ts';
import { makeNoise, NOISE_SIZE } from './noise.ts';
import { describeRidges } from './ridges.ts';
import { shownPart } from './view.ts';

describe('shownPart', () => {
	it('shows the whole painting when it is stretched to fill', () => {
		expect(shownPart(valley, 1920, 900, 'fill', 72)).toEqual({
			x: 0,
			y: 0,
			width: 2600,
			height: 1500
		});
	});

	it('crops the sides on a narrow screen, like the still picture', () => {
		const part = shownPart(valley, 375, 600, 'cover', 72);
		expect(part.height).toBeCloseTo(1500);
		expect(part.width).toBeCloseTo(937.5);
		expect(part.x).toBeCloseTo((2600 - 937.5) * 0.72);
	});
});

describe('describeRidges', () => {
	it('keeps the heights and walks further along a slope than on flat land', () => {
		const flat = new Array<number>(100).fill(1000 * 32);
		const slope = Array.from({ length: 100 }, (_, x) => (500 + x * 2) * 32);
		const file = Uint16Array.from([...flat, ...slope, ...new Array<number>(4 * 100).fill(0)]);
		const { width, values } = describeRidges(file, 6);

		expect(width).toBe(100);
		expect(values[0]).toBe(1000);
		const walkedFlat = values[99 * 4 + 1];
		const walkedSlope = values[199 * 4 + 1];
		expect(walkedSlope).toBeGreaterThan(walkedFlat * 1.2);
		expect(values[150 * 4 + 2]).toBeGreaterThan(0);
	});
});

describe('makeNoise', () => {
	it('is the same every time and has no seam', () => {
		const noise = makeNoise();
		expect(noise).toEqual(makeNoise());
		const at = (x: number, y: number) => noise[(y * NOISE_SIZE + x) * 4];
		for (let y = 0; y < NOISE_SIZE; y += 16) {
			expect(Math.abs(at(0, y) - at(NOISE_SIZE - 1, y))).toBeLessThan(40);
		}
	});
});

it('every mountain is inside its painting', () => {
	for (const { height, highest, mountains } of [valley, ending]) {
		expect(highest).toBeGreaterThanOrEqual(0);
		for (const { foot } of mountains) expect(foot.to).toBeLessThanOrEqual(height);
	}
});
