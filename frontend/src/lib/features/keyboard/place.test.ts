import { describe, expect, it } from 'vitest';
import { inside, middle } from './place.ts';

const window = { width: 1500, height: 700 };
const size = { width: 700, height: 300 };
const field = (y: number, x = 500) => ({ x, y, width: 400, height: 50 });

describe('the place of the keyboard', () => {
	it('is the middle of the window', () => {
		expect(middle(size, window)).toEqual({ x: 400, y: 200, covers: false });
		expect(middle(size, window, field(50))).toMatchObject({ y: 200 });
		expect(middle(size, window, field(300, 1200))).toMatchObject({ y: 200 });
	});

	it('leaves the field free', () => {
		expect(middle(size, window, field(240))).toMatchObject({ y: 328, covers: false });
		expect(middle(size, window, field(420))).toMatchObject({ y: 106, covers: false });
	});

	it('is the lower edge when there is no room beside the field', () => {
		const low = { width: 1500, height: 500 };
		expect(middle(size, low, field(200))).toMatchObject({ y: 192, covers: true });
	});

	it('never leaves the window', () => {
		expect(inside({ x: -50, y: 900 }, size, window)).toEqual({ x: 8, y: 392 });
	});
});
