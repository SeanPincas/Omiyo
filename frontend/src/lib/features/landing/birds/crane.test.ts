import { describe, expect, it } from 'vitest';
import { projector } from './crane.ts';
import { cranesOverTheLake, poseOf } from './flock.ts';

describe('a crane', () => {
	it('always has its beak in the direction it flies', () => {
		for (let turn = 0; turn < Math.PI * 2; turn += 0.3) {
			const [beak] = projector(40, turn)(1, 0, 0);
			const movesRight = Math.cos(turn + 0.01) - Math.cos(turn);
			if (Math.abs(movesRight) > 0.002) expect(Math.sign(beak)).toBe(Math.sign(movesRight));
		}
	});

	it('stays inside its area, so no wing is cut off', () => {
		const { width, height } = cranesOverTheLake.area;
		for (const index of cranesOverTheLake.birds.keys()) {
			for (let seconds = 0; seconds < 600; seconds += 0.2) {
				const { x, y, size } = poseOf(cranesOverTheLake, index, seconds);
				expect(Math.min(x, width - x)).toBeGreaterThan(size);
				expect(Math.min(y, height - y)).toBeGreaterThan(size * 0.9);
			}
		}
	});
});
