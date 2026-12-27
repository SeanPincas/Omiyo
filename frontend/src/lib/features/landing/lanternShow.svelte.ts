// Lights the three lanterns one after another, then changes what is written on them, one lantern at
// a time. Only while they are in view.

import { prefersReducedMotion } from 'svelte/motion';
import { wordsToAdd, wordsToReview } from './lanternWords.ts';
import { categories } from './sampleEntries.ts';

const LANTERNS = 3;
const TIME_BETWEEN_LIGHTS = 550;
const TIME_BETWEEN_CHANGES = 1400; // So each lantern can be read for three times as long

export class LanternShow {
	/** How many are lit. All of them until the page is ready, and without scripts. */
	lit = $state(LANTERNS);
	/** How many times something was changed */
	#changes = $state(0);
	readonly toAdd = $derived(wordsToAdd[this.#turnOf(0) % wordsToAdd.length]);
	readonly category = $derived(categories[this.#turnOf(1) % categories.length]);
	readonly toReview = $derived(wordsToReview[this.#turnOf(2) % wordsToReview.length]);

	/** How many of those changes were on this lantern */
	#turnOf(lantern: number) {
		return Math.floor((this.#changes + LANTERNS - 1 - lantern) / LANTERNS);
	}

	/** Attach to the element that holds the lanterns */
	run = (lanterns: HTMLElement) => {
		if (prefersReducedMotion.current) return;
		this.lit = 0;
		let timer: ReturnType<typeof setTimeout>;

		const next = () => {
			if (this.lit < LANTERNS) this.lit++;
			else this.#changes++;
			timer = setTimeout(next, this.lit < LANTERNS ? TIME_BETWEEN_LIGHTS : TIME_BETWEEN_CHANGES);
		};
		const view = new IntersectionObserver(
			(changes) => {
				clearTimeout(timer);
				// A busy page can report several changes at once. Only the last one is true now.
				if (changes.at(-1)?.isIntersecting)
					timer = setTimeout(next, this.lit ? TIME_BETWEEN_CHANGES : 0);
			},
			{ threshold: 0.35 }
		);
		view.observe(lanterns);
		return () => {
			view.disconnect();
			clearTimeout(timer);
		};
	};
}
