import { describe, expect, it } from 'vitest';
import { addSafetyHeaders } from './safetyHeaders.ts';

function headersFor(address: string, signedIn = false, start: HeadersInit = {}): Headers {
	const headers = new Headers(start);
	addSafetyHeaders(headers, new URL(address), signedIn);
	return headers;
}

describe('addSafetyHeaders', () => {
	it('stops other sites from showing Omiyo inside their page', () => {
		const headers = headersFor('http://localhost:5173/');
		expect(headers.get('x-frame-options')).toBe('DENY');
		expect(headers.get('content-security-policy')).toContain("frame-ancestors 'none'");
	});

	it('asks for https only on a real address', () => {
		expect(headersFor('http://localhost:5173/').has('strict-transport-security')).toBe(false);
		expect(headersFor('https://omiyo.test/').has('strict-transport-security')).toBe(true);
	});

	it('keeps pages of signed-in people out of shared caches', () => {
		expect(headersFor('http://localhost:5173/home', true).get('cache-control')).toContain(
			'private'
		);
		expect(headersFor('http://localhost:5173/').has('cache-control')).toBe(false);
	});

	it('leaves a caching rule that is already there', () => {
		const headers = headersFor('http://localhost:5173/', true, { 'cache-control': 'no-store' });
		expect(headers.get('cache-control')).toBe('no-store');
	});
});
