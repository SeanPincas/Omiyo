import { describe, expect, it } from 'vitest';
import { barPlace, isAtEnd, pageDistance } from './barPlace.ts';
import { isDark } from './darkParts.ts';
import { speedAfter } from './holdToScroll.ts';
import { BALL_RADIUS, ballSize, inkPlace, straightBar, turnBall } from './inkBall.ts';
import { flowInk, isDry, LONGEST_TRAIL, noInk } from './inkTrail.ts';
import { inkAt } from './paintInk.ts';

const FRAME = 1 / 60;

function scroll(speed: number, seconds: number, trail = noInk()) {
	for (let time = 0; time < seconds; time += FRAME) trail = flowInk(trail, speed, FRAME);
	return trail;
}

describe('barPlace', () => {
	it('goes from the top to the end of the window', () => {
		const start = barPlace({ window: 700, page: 7000, scrolled: 0 })!;
		const end = barPlace({ window: 700, page: 7000, scrolled: 6300 })!;
		expect(start.top).toBe(5);
		expect(end.top + end.height).toBeCloseTo(695);
	});

	it('stays long enough to grab on a very long page', () => {
		expect(barPlace({ window: 700, page: 90000, scrolled: 0 })!.height).toBe(130);
	});

	it('is not needed when everything is in view', () => {
		expect(barPlace({ window: 700, page: 700, scrolled: 0 })).toBeNull();
	});

	it('dragging the bar all the way moves the page all the way', () => {
		const page = { window: 700, page: 7000, scrolled: 0 };
		expect(pageDistance(barPlace(page)!.travel, barPlace(page)!.travel, page)).toBe(6300);
	});
});

describe('the ink', () => {
	it('is longer when scrolling faster, up to a limit', () => {
		expect(scroll(1500, 0.5).length).toBeGreaterThan(scroll(600, 0.5).length);
		expect(scroll(90000, 1).length).toBeLessThanOrEqual(LONGEST_TRAIL);
	});

	it('dries away in less than half a second', () => {
		const fresh = scroll(2000, 0.5);
		expect(isDry(fresh)).toBe(false);
		expect(isDry(scroll(0, 0.5, fresh))).toBe(true);
	});

	it('is full beside the bar and gone at its end', () => {
		const trail = { length: 100, dryness: 0 };
		expect(inkAt(0, 1, 300, trail, 10)).toBeGreaterThan(0.9);
		expect(inkAt(0, 100, 300, trail, 10)).toBe(0);
	});
});

describe('the ink ball', () => {
	const roll = (seconds: number, rolling = true, ball = straightBar()) => {
		for (let time = 0; time < seconds; time += FRAME) ball = turnBall(ball, rolling, FRAME);
		return ball;
	};
	const bar = { top: 500, height: 130, width: 10 };
	const middle = { x: 80, y: 600 };

	it('rolls up at the end, and is a plain bar again after leaving it', () => {
		const ball = roll(2);
		expect(ball.rolled).toBe(1);
		expect(ballSize(ball)).toBe(BALL_RADIUS);
		expect(roll(1, false, ball).rolled).toBe(0);
	});

	it('starts exactly where the bar is, and ends inside the ball', () => {
		expect(inkPlace(0, straightBar(), bar, middle)).toEqual({ x: 106, y: 500, width: 10 });
		expect(inkPlace(1, straightBar(), bar, middle)).toEqual({ x: 106, y: 630, width: 10 });
		for (const along of [0, 0.5, 1]) {
			const { x, y } = inkPlace(along, roll(2), bar, middle);
			expect(Math.hypot(x - middle.x, y - middle.y)).toBeLessThan(BALL_RADIUS);
		}
	});

	it('goes in with its lower end first, clockwise: below, left, above', () => {
		const quarters = new Set<string>();
		const order: string[] = [];
		for (let rolled = 0.08; rolled < 0.8; rolled += 0.005) {
			const { x, y } = inkPlace(1, { rolled, turn: 0 }, bar, middle);
			const [right, down] = [x - middle.x, y - middle.y];
			const side =
				Math.abs(down) > Math.abs(right)
					? down > 0
						? 'below'
						: 'above'
					: right > 0
						? 'right'
						: 'left';
			if (!quarters.has(side)) order.push(side);
			quarters.add(side);
		}
		expect(order.join(' ')).toMatch(/below left above/);
		// The upper end is still on the straight line while the lower end is curling
		expect(inkPlace(0, { rolled: 0.15, turn: 0 }, bar, middle).x).toBe(106);
	});

	it('is only for the end of long pages', () => {
		expect(isAtEnd({ window: 700, page: 5000, scrolled: 4300 })).toBe(true);
		expect(isAtEnd({ window: 700, page: 5000, scrolled: 4200 })).toBe(false);
		expect(isAtEnd({ window: 700, page: 900, scrolled: 200 })).toBe(false);
	});

	it('scrolls faster the longer it is held, up to a limit', () => {
		expect(speedAfter(1)).toBeGreaterThan(speedAfter(0));
		expect(speedAfter(10)).toBe(speedAfter(5));
	});
});

it('knows which rows are over a black part of the page', () => {
	const parts = [{ top: 100, bottom: 200 }];
	expect([99, 100, 199, 200].map((y) => isDark(parts, y))).toEqual([false, true, true, false]);
});
