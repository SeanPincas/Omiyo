import { expect, it } from 'vitest';
import { nameOf } from './nameOf.ts';

it('shows the best name there is', () => {
	const primaryEmailAddress = { emailAddress: 'hana.mori@example.com' };
	expect(nameOf({ fullName: 'Hana Mori', username: 'hana', primaryEmailAddress })).toBe(
		'Hana Mori'
	);
	expect(nameOf({ fullName: null, username: 'hana', primaryEmailAddress })).toBe('hana');
	expect(nameOf({ fullName: ' ', username: null, primaryEmailAddress })).toBe('hana.mori');
	expect(nameOf({})).toBe('Your journal');
});
