// The sign-in popup of the landing page. Only "Start with this word" opens it, so the typed word is
// not lost. The other buttons go to the sign-in page.

import { opensNewTab } from '#lib/components/ui/linkClick.ts';

export type SignInTab = 'login' | 'register';

/** Which tab of the popup is open, or null when the popup is closed */
export const signInPopup = $state<{ tab: SignInTab | null }>({ tab: null });

/**
 * For a link to /signin: opens the popup in its place. The link itself still works in a
 * new tab, and before the page is ready.
 */
export const openSignIn = (tab: SignInTab) => (event: MouseEvent) => {
	if (opensNewTab(event)) return;
	event.preventDefault();
	signInPopup.tab = tab;
};
