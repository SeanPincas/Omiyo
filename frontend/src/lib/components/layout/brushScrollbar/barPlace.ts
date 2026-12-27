/** Space above the bar at the top of the page, and below it at the end */
const ENDS = 5;
const SHORTEST = 130;
const LARGEST_SHARE = 0.4;

export type Page = { window: number; page: number; scrolled: number };

/** Where the bar is and how long. `null` when the whole page is already in view. */
export function barPlace({ window, page, scrolled }: Page) {
	const hidden = page - window;
	if (hidden <= 1) return null;
	const track = window - ENDS * 2;
	const height = Math.min(track * LARGEST_SHARE, Math.max(SHORTEST, (track * window) / page));
	const progress = Math.min(1, Math.max(0, scrolled / hidden));
	return { top: ENDS + (track - height) * progress, height, travel: track - height };
}

/** The end of a page that is long enough to need a way back up */
export const isAtEnd = ({ window, page, scrolled }: Page) =>
	page > window * 2 && page - window - scrolled <= 2;

/** How far the page moves when the bar is dragged this far */
export function pageDistance(dragged: number, travel: number, { window, page }: Page) {
	return travel > 0 ? (dragged / travel) * (page - window) : 0;
}
