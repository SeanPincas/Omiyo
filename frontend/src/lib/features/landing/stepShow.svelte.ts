// Shows the writing on the three lily pads one after another, then changes it, one pad at a time.
// Only while they are in view.

import { prefersReducedMotion } from 'svelte/motion';
import { wordsToAdd, wordsToReview } from './stepWords.ts';
import { categories } from './sampleEntries.ts';

const PADS = 3;
const TIME_BETWEEN_PADS = 550;
const TIME_BETWEEN_CHANGES = 1400; // So each pad can be read for three times as long

export class StepShow {
	/** How many have their writing. All of them until the page is ready, and without scripts. */
	shown = $state(PADS);
	/** How many times something was changed */
	#changes = $state(0);
	readonly toAdd = $derived(wordsToAdd[this.#turnOf(0) % wordsToAdd.length]);
	readonly category = $derived(categories[this.#turnOf(1) % categories.length]);
	readonly toReview = $derived(wordsToReview[this.#turnOf(2) % wordsToReview.length]);

	/** How many of those changes were on this pad */
	#turnOf(pad: number) {
		return Math.floor((this.#changes + PADS - 1 - pad) / PADS);
	}

	/** Attach to the element that holds the pads */
	run = (pads: HTMLElement) => {
		if (prefersReducedMotion.current) return;
		this.shown = 0;
		let timer: ReturnType<typeof setTimeout>;

		const next = () => {
			if (this.shown < PADS) this.shown++;
			else this.#changes++;
			timer = setTimeout(next, this.shown < PADS ? TIME_BETWEEN_PADS : TIME_BETWEEN_CHANGES);
		};
		const view = new IntersectionObserver(
			(changes) => {
				clearTimeout(timer);
				// A busy page can report several changes at once. Only the last one is true now.
				if (changes.at(-1)?.isIntersecting)
					timer = setTimeout(next, this.shown ? TIME_BETWEEN_CHANGES : 0);
			},
			{ threshold: 0.35 }
		);
		view.observe(pads);
		return () => {
			view.disconnect();
			clearTimeout(timer);
		};
	};
}
