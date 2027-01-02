// Tells when this page is fetching other words, for a search, a category, an order or a page of words.

import { navigating, page } from '$app/state';

/** Quick answers come without a sign, so the page does not flicker */
const PATIENCE = 300;

export function wordsFetching() {
	let slow = $state(false);
	const going = $derived(navigating.to?.url.pathname === page.url.pathname);

	$effect(() => {
		if (!going) return;
		const timer = setTimeout(() => (slow = true), PATIENCE);
		return () => {
			clearTimeout(timer);
			slow = false;
		};
	});

	return {
		get now() {
			return slow;
		}
	};
}
