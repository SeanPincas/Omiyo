/** Rules the browser follows on every page, so other sites cannot misuse Omiyo. */
const ALWAYS = {
	// No other site may show Omiyo inside its own page and trick people into clicking
	'content-security-policy': "frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
	'x-frame-options': 'DENY',
	'x-content-type-options': 'nosniff',
	// Other sites see only our address, never the rest of a link
	'referrer-policy': 'strict-origin-when-cross-origin',
	'permissions-policy': 'camera=(), microphone=(), geolocation=()'
};

const ONE_YEAR_SECONDS = 31_536_000;

export function addSafetyHeaders(headers: Headers, url: URL, signedIn: boolean): void {
	for (const [name, value] of Object.entries(ALWAYS)) headers.set(name, value);

	// Localhost has no https, so only a real address asks for it
	if (url.protocol === 'https:') {
		headers.set('strict-transport-security', `max-age=${ONE_YEAR_SECONDS}`);
	}
	// Someone's own words must not be kept by anything between us and their browser
	if (signedIn && !headers.has('cache-control')) {
		headers.set('cache-control', 'private, no-cache');
	}
}
