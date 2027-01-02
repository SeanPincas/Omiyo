import { showsHalf } from './scrollingList.ts';

const TALLEST = 312;
/** Three choices. In less room the page has to scroll. */
const SHORTEST = 140;
const EDGE = 12;
/** Of tiles. With more the list scrolls, and half of the next row tells so. */
const MOST_ROWS = 5;

/**
 * Tiles, and every list on phones and tablets: over everything else, in the middle of the screen. Other lists
 * stay under their field, above the bottom of the window.
 */
export function placeList(sheet: HTMLElement) {
	const list = sheet.querySelector<HTMLElement>('.menu')!;
	const inTiles = list.classList.contains('menu-tiles');
	if (inTiles || matchMedia('(max-width: 1023px)').matches) {
		sheet.popover = 'manual';
		sheet.showPopover();
		const columns = inTiles ? getComputedStyle(list).gridTemplateColumns.split(' ').length : 1;
		return showsHalf([...list.children], inTiles ? MOST_ROWS * columns : undefined)(list);
	}
	const room = innerHeight - list.getBoundingClientRect().top - EDGE;
	list.style.maxHeight = `${Math.max(SHORTEST, Math.min(TALLEST, room))}px`;
}
