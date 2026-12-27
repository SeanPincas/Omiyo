import { describe, expect, it } from 'vitest';
import {
	besideTheSun,
	FARTHEST,
	leftOfTheWords,
	poseOf,
	rightOfTheWords,
	wingsOf
} from './flock.ts';

const moments = Array.from({ length: 3000 }, (_, index) => index * 0.2);

describe('the flock', () => {
	it('stays in a small area: no bird goes far from its place', () => {
		besideTheSun.birds.forEach((home, bird) => {
			for (const seconds of moments) {
				const { x, y } = poseOf(besideTheSun, bird, seconds);
				expect(Math.hypot(x - home.x, y - home.y)).toBeLessThan(FARTHEST);
			}
		});
	});

	it('flaps: every pair of wings goes well up and well down', () => {
		besideTheSun.birds.forEach((_, bird) => {
			const wings = moments.map((seconds) => poseOf(besideTheSun, bird, seconds).wing);
			expect(Math.max(...wings)).toBeGreaterThan(0.8);
			expect(Math.min(...wings)).toBeLessThan(-0.8);
		});
	});

	it('moves smoothly, with no jumps', () => {
		besideTheSun.birds.forEach((_, bird) => {
			for (const seconds of moments) {
				const now = poseOf(besideTheSun, bird, seconds);
				const next = poseOf(besideTheSun, bird, seconds + 1 / 30);
				expect(Math.hypot(next.x - now.x, next.y - now.y)).toBeLessThan(2);
			}
		});
	});

	it('flaps 2 to 4 times, then glides', () => {
		besideTheSun.birds.forEach((_, bird) => {
			// Counts how often the wings come down between two glides
			const groups: number[] = [];
			let flaps = 0;
			let gliding = 0;
			let before = wingsOf(bird, 0).wing;
			for (let seconds = 0; seconds < 300; seconds += 0.02) {
				const { wing, strength } = wingsOf(bird, seconds);
				if (before > -0.4 && wing <= -0.4) flaps++;
				if (strength < 0.01) gliding++;
				if (strength < 0.01 && flaps > 0) {
					groups.push(flaps);
					flaps = 0;
				}
				before = wing;
			}
			// Two groups can meet at the end of one round and the start of the next
			const usual = groups.filter((group) => group <= 4);
			expect(usual.length).toBeGreaterThan(groups.length * 0.8);
			expect(gliding * 0.02).toBeGreaterThan(300 * 0.35);
		});
	});

	it('flies all the way around its place', () => {
		besideTheSun.birds.forEach((home, bird) => {
			const places = moments.slice(0, 100).map((seconds) => poseOf(besideTheSun, bird, seconds));
			expect(Math.max(...places.map(({ x }) => x - home.x))).toBeGreaterThan(25);
			expect(Math.min(...places.map(({ x }) => x - home.x))).toBeLessThan(-25);
			expect(Math.max(...places.map(({ y }) => y - home.y))).toBeGreaterThan(8);
			expect(Math.min(...places.map(({ y }) => y - home.y))).toBeLessThan(-8);
		});
	});

	it('does not move together: two birds never share a rhythm', () => {
		expect(poseOf(besideTheSun, 0, 10).wing).not.toBeCloseTo(poseOf(besideTheSun, 1, 10).wing);
	});
});

describe('the flocks at the end of the page', () => {
	it('has four birds at the left and three at the right', () => {
		expect(leftOfTheWords.birds).toHaveLength(4);
		expect(rightOfTheWords.birds).toHaveLength(3);
	});

	it('never flies out of its area, so no bird is cut off', () => {
		for (const flock of [leftOfTheWords, rightOfTheWords]) {
			const { width, height } = flock.area;
			for (const index of flock.birds.keys()) {
				for (const seconds of moments) {
					const { x, y, size } = poseOf(flock, index, seconds);
					expect(Math.min(x, width - x)).toBeGreaterThan(size);
					expect(Math.min(y, height - y)).toBeGreaterThan(size);
				}
			}
		}
	});
});
