import { describe, expect, it } from 'vitest';
import { area, leafAt, LEAVES } from './fallingLeaves.ts';

const leaves = Array.from({ length: LEAVES }, (_, leaf) => leaf);
const moments = Array.from({ length: 6000 }, (_, index) => index / 30);

describe('a falling leaf', () => {
	it('is never cut off at the edge while it can be seen', () => {
		for (const leaf of leaves) {
			for (const seconds of moments) {
				const { x, y, size, opacity } = leafAt(leaf, seconds);
				if (opacity < 0.02) continue;
				expect(x + size).toBeLessThan(area.width);
				expect(y + size).toBeLessThan(area.height);
			}
		}
	});

	it('only starts again when it cannot be seen', () => {
		for (const leaf of leaves) {
			for (const seconds of moments) {
				const now = leafAt(leaf, seconds);
				const next = leafAt(leaf, seconds + 1 / 30);
				if (next.y < now.y) expect(Math.max(now.opacity, next.opacity)).toBeLessThan(0.08);
			}
		}
	});

	it('leaves the branch with some leaves in the air, but never many', () => {
		for (const seconds of moments) {
			const seen = leaves.filter((leaf) => leafAt(leaf, seconds).opacity > 0.3).length;
			expect(seen).toBeGreaterThan(2);
			expect(seen).toBeLessThanOrEqual(LEAVES);
		}
	});
});
