// The days of the activity calendar. Days are text such as "2026-12-28", as the backend sends them.

import type { Progress } from '#lib/types/backend.ts';

type DayCounts = Progress['activity'];

const WEEKS = 13;
const DAY_MS = 86_400_000;

export interface CalendarDay {
	day: string;
	count: number;
	/** How dark the square is, from 0 to 3. */
	level: number;
	isToday: boolean;
	/** Later this week. It has no square yet. */
	isLater: boolean;
}

const read = (day: string) => new Date(`${day}T00:00:00Z`);
const write = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (day: string, days: number) => write(new Date(read(day).getTime() + days * DAY_MS));

function levelOf(count: number): number {
	if (count === 0) return 0;
	if (count < 3) return 1;
	return count < 6 ? 2 : 3;
}

/** Monday to Sunday of the last weeks. The last one is this week. */
export function calendarDays(activity: DayCounts, today: string, weeks = WEEKS): CalendarDay[] {
	const counts = new Map(activity.map(({ day, count }) => [day, count]));
	const daysSinceMonday = (read(today).getUTCDay() + 6) % 7;
	const first = addDays(today, -daysSinceMonday - (weeks - 1) * 7);

	return Array.from({ length: weeks * 7 }, (_, index) => {
		const day = addDays(first, index);
		const count = counts.get(day) ?? 0;
		return { day, count, level: levelOf(count), isToday: day === today, isLater: day > today };
	});
}

export interface MonthLabel {
	name: string;
	/** The column of its first whole week, from 1. */
	column: number;
}

/** Where each month starts. A month with hardly any room for its name is left out. */
export function monthLabels(days: CalendarDay[]): MonthLabel[] {
	const labels: MonthLabel[] = [];
	for (let index = 0; index < days.length; index += 7) {
		const name = monthName(days[index].day);
		if (name !== labels.at(-1)?.name) labels.push({ name, column: index / 7 + 1 });
	}
	return labels.filter(
		({ column }, place) => (labels[place + 1]?.column ?? WEEKS + 2) - column > 1
	);
}

export const monthName = (day: string) =>
	read(day).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });

/** Such as "Dec 28: 3 words". */
export function describeDay({ day, count }: CalendarDay): string {
	const date = read(day).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		timeZone: 'UTC'
	});
	return `${date}: ${count} ${count === 1 ? 'word' : 'words'}`;
}
