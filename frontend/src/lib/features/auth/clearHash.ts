import { replaceState } from '$app/navigation';
import { page } from '$app/state';

/** Clerk keeps its place in the address, such as #/factor-one. A form must not start from the place
 * of another form, or from a section of the page such as #features. */
export function clearHash() {
	// eslint-disable-next-line svelte/no-navigation-without-resolve -- the same page
	if (location.hash) void replaceState(location.pathname + location.search, page.state);
}
