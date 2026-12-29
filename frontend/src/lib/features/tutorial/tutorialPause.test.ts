import { describe, expect, it } from 'vitest';
import { stillPaused } from './tutorialPause.ts';

describe('the pause of the tutorial', () => {
	it('lasts until its time has come', () => {
		expect(stillPaused('2000', 1999)).toBe(true);
		expect(stillPaused('2000', 2000)).toBe(false);
	});

	it('is not there without a time, or with something unreadable', () => {
		expect(stillPaused(null, 1)).toBe(false);
		expect(stillPaused('soon', 1)).toBe(false);
	});
});
