// The two rules of a list that scrolls. Use them with the class `scrolls` (styles/scrolling.scss).

import type { Attachment } from 'svelte/attachments';

/** How long the scrollbar stays after the last move */
const STAYS = 900;

/** The scrollbar only shows while someone scrolls */
export const quietScrollbar: Attachment<HTMLElement> = (list) => {
	let timer: ReturnType<typeof setTimeout>;
	function show() {
		list.dataset.scrolling = '';
		clearTimeout(timer);
		timer = setTimeout(() => delete list.dataset.scrolling, STAYS);
	}
	list.addEventListener('scroll', show, { passive: true });
	return () => {
		clearTimeout(timer);
		list.removeEventListener('scroll', show);
	};
};

/** The height at which the last item in sight is cut in half, or nothing when all items fit. With `most` that
	many items are whole at the most, also when there is more room. */
export function halfItemHeight(
	items: { top: number; height: number }[],
	room: number,
	most = Infinity
) {
	const last = items.at(-1);
	const extra = items[most];
	if (extra) room = Math.min(room, extra.top + extra.height / 2);
	if (!last || last.top + last.height <= room + 1) return undefined;
	const halves = items.map(({ top, height }) => top + height / 2);
	return halves.findLast((half) => half <= room);
}

/** Half of the last item in sight tells that there is more below. Give it what is in the list, so it measures
	again when that changes. `most` is how many it shows whole at the most. */
export const showsHalf =
	(items: unknown[], most?: number): Attachment<HTMLElement> =>
	(list) => {
		if (!items.length) return;

		function measure() {
			list.style.maxHeight = '';
			const items = [...list.children] as HTMLElement[];
			const height = halfItemHeight(
				items.map((item) => ({ top: item.offsetTop, height: item.offsetHeight })),
				list.clientHeight,
				most
			);
			if (height) list.style.maxHeight = `${height}px`;
		}
		measure();
		// The room also changes when the parts beside the list do
		const observer = new ResizeObserver(measure);
		if (list.parentElement) observer.observe(list.parentElement);
		if (list.nextElementSibling) observer.observe(list.nextElementSibling);
		window.addEventListener('resize', measure);
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', measure);
		};
	};
