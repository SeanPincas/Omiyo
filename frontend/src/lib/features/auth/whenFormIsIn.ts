/** The rolled scroll is seen for a moment, also when the form is there at once */
const AT_LEAST = 350;
/** A slow form should not keep the scroll closed. "Loading…" is on the paper then. */
const AT_MOST = 1500;

/** Calls `ready` once, when Clerk has put its form in the element. Returns how to stop waiting. */
export function whenFormIsIn(element: HTMLElement, ready: () => void): () => void {
	const start = performance.now();
	const isIn = () => !!element.querySelector('.cl-cardBox');
	let timer = setTimeout(ready, isIn() ? AT_LEAST : AT_MOST);

	const form = new MutationObserver(() => {
		if (!isIn()) return;
		form.disconnect();
		clearTimeout(timer);
		timer = setTimeout(ready, Math.max(0, AT_LEAST - (performance.now() - start)));
	});
	if (!isIn()) form.observe(element, { childList: true, subtree: true });
	return () => {
		form.disconnect();
		clearTimeout(timer);
	};
}
