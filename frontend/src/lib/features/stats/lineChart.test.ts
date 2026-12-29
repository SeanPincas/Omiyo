import { expect, it } from 'vitest';
import { chartLine } from './lineChart.ts';

const box = { left: 0, right: 100, top: 0, bottom: 60 };
const stepsOf = (...values: number[]) => chartLine(values, box).steps.map(({ value }) => value);

it('uses round steps', () => {
	expect(stepsOf(0, 0)).toEqual([0, 1]);
	expect(stepsOf(3)).toEqual([0, 1, 2, 3]);
	expect(stepsOf(40, 120)).toEqual([0, 50, 100, 150]);
	expect(stepsOf(1300)).toEqual([0, 500, 1000, 1500]);
});

it('places the points from left to right and from the bottom up', () => {
	expect(chartLine([0, 75, 150], box).points).toEqual([
		{ x: 0, y: 60 },
		{ x: 50, y: 30 },
		{ x: 100, y: 0 }
	]);
});
