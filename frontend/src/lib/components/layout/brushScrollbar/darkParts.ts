/** Places on the page that are ink black, where the ink has to be red to be seen. */
export type DarkPart = { top: number; bottom: number };

/** Ink black sections, and pictures whose ground is black from a share of their height down */
const DARK = '.background-ink, [data-ink-from]';

/** The dark places the scrollbar passes, measured from the top of the window */
export function findDarkParts(): DarkPart[] {
	const parts: DarkPart[] = [];
	for (const element of document.querySelectorAll<HTMLElement>(DARK)) {
		const { top, bottom, right, height } = element.getBoundingClientRect();
		const reachesTheBar = right > document.documentElement.clientWidth - 20;
		if (!reachesTheBar || bottom <= 0 || top >= innerHeight) continue;
		parts.push({ top: top + height * Number(element.dataset.inkFrom ?? 0), bottom });
	}
	return parts;
}

export const isDark = (parts: DarkPart[], y: number) =>
	parts.some((part) => y >= part.top && y < part.bottom);
