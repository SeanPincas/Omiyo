import { describe, expect, it } from 'vitest';
import { nextPage, redirectFor } from './pageAccess.ts';

const at = (path: string) => new URL(path, 'http://localhost:5173');

describe('redirectFor', () => {
	it('sends a visitor to the sign-in page, and remembers the page', () => {
		expect(redirectFor('/(app)/words', at('/words?search=犬&page=2'), false)).toBe(
			`/signin?next=${encodeURIComponent('/words?search=%E7%8A%AC&page=2')}`
		);
	});

	it('protects every page in the (app) folder', () => {
		expect(redirectFor('/(app)/something/new', at('/something/new'), false)).toMatch(/^\/signin/);
	});

	it.each(['/(public)', '/(public)/signin', '/(public)/privacy', null])(
		'lets a visitor open %s',
		(route) => {
			expect(redirectFor(route, at('/'), false)).toBeNull();
		}
	);

	it('lets a signed-in user open app pages and public information', () => {
		expect(redirectFor('/(public)', at('/'), true)).toBeNull();
		expect(redirectFor('/(app)/home', at('/home'), true)).toBeNull();
		expect(redirectFor('/(public)/privacy', at('/privacy'), true)).toBeNull();
	});

	it('skips the sign-in page when already signed in', () => {
		expect(redirectFor('/(public)/signin', at('/signin?next=/words'), true)).toBe('/words');
	});
});

describe('nextPage', () => {
	it.each([
		['/words?page=2', '/words?page=2'],
		['', '/home'],
		['words', '/home'],
		['https://bad.example', '/home'],
		['//bad.example', '/home'],
		['/\\bad.example', '/home'],
		['/\t/bad.example', '/home'],
		['/.//bad.example', '/home'],
		['javascript:alert(1)', '/home']
	])('turns %j into %s', (next, expected) => {
		expect(nextPage(at(`/signin?next=${encodeURIComponent(next)}`))).toBe(expected);
	});
});
