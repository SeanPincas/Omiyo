// Turns the pages of the categories: by itself every few seconds, and with the two buttons. It waits
// while someone points at it or uses it with the keyboard, and while it is out of sight.

import { prefersReducedMotion } from 'svelte/motion';

const TIME = 3800;
export const PER_PAGE = 7;

/** Which ones a page shows. The last page is always full too, so it may repeat a few. */
export function pageOf(page: number, total: number): [from: number, to: number] {
	const from = Math.max(0, Math.min(page * PER_PAGE, total - PER_PAGE));
	return [from, from + PER_PAGE];
}

export class SlideShow {
	page = $state(0);
	/** 1 when it went on, -1 when it went back */
	direction = $state(1);
	readonly pages: number;
	readonly #total: () => number;
	#timer: ReturnType<typeof setInterval> | undefined;

	constructor(total: () => number) {
		this.#total = total;
		this.pages = $derived(Math.max(1, Math.ceil(this.#total() / PER_PAGE)));
	}

	get shown() {
		return pageOf(Math.min(this.page, this.pages - 1), this.#total());
	}

	/** To the next page or the one before, and around at the ends */
	turn = (step: 1 | -1) => {
		this.direction = step;
		this.page = (this.page + step + this.pages) % this.pages;
	};

	/** To the page with this one */
	showPlace(place: number) {
		this.page = Math.floor(place / PER_PAGE);
	}

	/** Attach to the whole block */
	run = (block: HTMLElement) => {
		let inView = false;
		const mayTurn = () =>
			inView &&
			!document.hidden &&
			!block.matches(':hover, :has(:focus-visible)') &&
			!document.querySelector('dialog[open]');

		const restart = () => {
			clearInterval(this.#timer);
			if (prefersReducedMotion.current) return;
			this.#timer = setInterval(() => mayTurn() && this.turn(1), TIME);
		};
		const view = new IntersectionObserver((changes) => {
			inView = !!changes.at(-1)?.isIntersecting;
			restart();
		});
		view.observe(block);
		// A full pause again after someone used it
		block.addEventListener('pointerleave', restart);
		block.addEventListener('click', restart);
		return () => {
			clearInterval(this.#timer);
			view.disconnect();
			block.removeEventListener('pointerleave', restart);
			block.removeEventListener('click', restart);
		};
	};
}
