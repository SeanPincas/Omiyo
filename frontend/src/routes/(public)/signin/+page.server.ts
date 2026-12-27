import { REGISTER_COOKIE } from '#lib/features/auth/registerCookie.ts';
import { nextPage } from '#lib/server/pageAccess.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ url, cookies, isDataRequest }) => ({
	next: nextPage(url),
	askedToSignIn: url.searchParams.has('next'),
	// ?register opens that tab. The cookie only counts when the page is refreshed, not when a link
	// inside Omiyo leads here.
	creating:
		url.searchParams.has('register') ||
		(!isDataRequest && cookies.get(REGISTER_COOKIE) !== undefined)
});
