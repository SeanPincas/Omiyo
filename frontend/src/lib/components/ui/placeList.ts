const TALLEST = 312;
/** Three choices. In less room the page has to scroll. */
const SHORTEST = 140;
const EDGE = 12;

/**
 * Phones: puts the list over everything else, whatever box the field is in. Wider screens: keeps the
 * list under its field above the bottom of the window.
 */
export function placeList(sheet: HTMLElement) {
	if (matchMedia('(max-width: 767px)').matches) {
		sheet.popover = 'manual';
		sheet.showPopover();
		return;
	}
	const list = sheet.firstElementChild as HTMLElement;
	const room = innerHeight - list.getBoundingClientRect().top - EDGE;
	list.style.maxHeight = `${Math.max(SHORTEST, Math.min(TALLEST, room))}px`;
}
