const HOME = '/home';
/** Makes no sense for someone who is already signed in. */
const SIGN_IN_PAGE = '/(public)/signin';

/**
 * Returns where to send someone who may not see a page, or null when they may.
 * Everything inside the (app) folder needs a signed-in user.
 */
export function redirectFor(routeId: string | null, url: URL, signedIn: boolean): string | null {
	if (!signedIn && routeId?.startsWith('/(app)')) {
		return `/signin?next=${encodeURIComponent(url.pathname + url.search)}`;
	}
	if (signedIn && routeId === SIGN_IN_PAGE) {
		return nextPage(url);
	}
	return null;
}

/** Reads ?next=, but only accepts pages on our own site. */
export function nextPage(url: URL): string {
	const next = url.searchParams.get('next');
	if (!next?.startsWith('/') || !URL.canParse(next, url.origin)) return HOME;

	const target = new URL(next, url.origin);
	const path = target.pathname + target.search;
	// A path starting with // would lead to another site.
	return target.origin === url.origin && !path.startsWith('//') ? path : HOME;
}
