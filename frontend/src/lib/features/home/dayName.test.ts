import { expect, it } from 'vitest';
import { dayName } from './dayName.ts';

it.each([
	['2026-12-27', 'Today'],
	['2026-12-26', 'Yesterday'],
	['2026-12-25', 'Friday'],
	['2026-12-20', 'Dec 20']
])('%s is %s', (day, name) => {
	expect(dayName(day, '2026-12-27')).toBe(name);
});
