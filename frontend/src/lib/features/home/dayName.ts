const DAY_MS = 86_400_000;

/** "Today", "Yesterday", the weekday within a week, or a date. Both are days like 2026-12-27. */
export function dayName(day: string, today: string): string {
	const date = new Date(`${day}T00:00:00Z`);
	const age = (Date.parse(`${today}T00:00:00Z`) - date.getTime()) / DAY_MS;
	if (age === 0) return 'Today';
	if (age === 1) return 'Yesterday';
	const format: Intl.DateTimeFormatOptions =
		age < 7 ? { weekday: 'long' } : { month: 'short', day: 'numeric' };
	return date.toLocaleDateString('en-US', { ...format, timeZone: 'UTC' });
}
