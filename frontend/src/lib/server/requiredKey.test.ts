import { describe, expect, it } from 'vitest';
import { requiredKey } from './requiredKey.ts';

const check = requiredKey('CLERK_SECRET_KEY', 'sk_');

describe('requiredKey', () => {
	it('accepts a key and ignores spaces around it', () => {
		expect(check(' sk_test_123 ')).toBe('sk_test_123');
	});

	it.each([undefined, '', '  '])('explains where to find a missing key', (value) => {
		expect(() => check(value)).toThrow(/CLERK_SECRET_KEY is missing.*Clerk dashboard/);
	});

	it('notices swapped keys without showing them', () => {
		expect(() => check('pk_test_123')).toThrow('must start with sk_');
		expect(() => check('pk_test_123')).not.toThrow('123');
	});
});
