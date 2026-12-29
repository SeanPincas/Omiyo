import { describe, expect, it } from 'vitest';
import { calendarDays, describeDay, monthLabels } from './calendar.ts';

const TODAY = '2026-12-30'; // A Wednesday
const days = calendarDays(
	[
		{ day: '2026-12-28', count: 1 },
		{ day: '2026-12-29', count: 4 },
		{ day: TODAY, count: 9 }
	],
	TODAY
);

describe('calendarDays', () => {
	it('shows 13 weeks from Monday to Sunday, and ends with this week', () => {
		expect(days).toHaveLength(91);
		expect(days[0].day).toBe('2026-10-05');
		expect(days[90].day).toBe('2027-01-03');
	});

	it('is darker when more was done', () => {
		expect(days.slice(84, 88).map(({ level }) => level)).toEqual([1, 2, 3, 0]);
	});

	it('knows today and the days after it', () => {
		expect(days.filter(({ isToday }) => isToday).map(({ day }) => day)).toEqual([TODAY]);
		expect(days.filter(({ isLater }) => isLater)).toHaveLength(4);
	});

	it('gives a Sunday to the week before it', () => {
		expect(calendarDays([], '2026-12-27').at(-1)).toMatchObject({
			day: '2026-12-27',
			isToday: true
		});
	});
});

it('names the months above their first week', () => {
	expect(monthLabels(days)).toEqual([
		{ name: 'Oct', column: 1 },
		{ name: 'Nov', column: 5 },
		{ name: 'Dec', column: 10 }
	]);
});

it('describes a day', () => {
	expect(describeDay(days[84])).toBe('Dec 28: 1 word');
	expect(describeDay(days[87])).toBe('Dec 31: 0 words');
});
