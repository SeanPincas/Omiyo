import { describe, expect, it } from 'vitest';
import { requiredUrl } from './requiredUrl.ts';

const check = requiredUrl('API_URL', 'http://localhost:8000');

describe('requiredUrl', () => {
	it('accepts a web address and removes the last slash', () => {
		expect(check('http://localhost:8000/')).toBe('http://localhost:8000');
	});

	it.each([undefined, ''])('explains how to fix a missing address', (value) => {
		expect(() => check(value)).toThrow(/API_URL is missing.*\.env\.example/);
	});

	it.each(['localhost:8000', 'not an address', 'ftp://localhost'])('refuses %s', (value) => {
		expect(() => check(value)).toThrow('API_URL must be a web address');
	});
});
