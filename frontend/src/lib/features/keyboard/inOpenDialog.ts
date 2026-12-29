import { TEXT_FIELDS } from './typeInto.ts';

/**
 * While a dialog is open, nothing outside it can be used. So this element moves into the dialog when
 * something can be typed there, and back when it closes.
 */
export function inOpenDialog(element: HTMLElement) {
	const home = element.parentElement;
	const move = () => {
		const dialog = [...document.querySelectorAll('dialog:modal')]
			.filter((dialog) => dialog.querySelector(TEXT_FIELDS))
			.at(-1);
		const place = dialog ?? home;
		if (place && element.parentElement !== place) place.append(element);
	};
	const changes = new MutationObserver(move);
	changes.observe(document.body, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: ['open']
	});
	move();
	return () => changes.disconnect();
}
