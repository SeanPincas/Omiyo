// Shows the two answers one after the other, a few seconds each: by itself a moment after the question comes into view, and
// whenever someone asks for it.

import { prefersReducedMotion } from 'svelte/motion';

const TIME_TO_THINK = 2200;
const TIME_TO_READ = 3600; // For each answer

/** First how it sounds, then what it means */
export type Answer = 'sound' | 'meaning';

export class AnswerShow {
	shown = $state<Answer>();
	#timer: ReturnType<typeof setTimeout> | undefined;

	show = () => {
		clearTimeout(this.#timer);
		this.shown = 'sound';
		this.#timer = setTimeout(() => {
			this.shown = 'meaning';
			this.#timer = setTimeout(() => (this.shown = undefined), TIME_TO_READ);
		}, TIME_TO_READ);
	};

	/** Attach to the element with the question */
	run = (question: HTMLElement) => {
		const view = new IntersectionObserver(
			(changes) => {
				if (this.shown) return; // Someone asked already, and it goes away by itself
				clearTimeout(this.#timer);
				// A busy page can report several changes at once. Only the last one is true now.
				if (changes.at(-1)?.isIntersecting && !prefersReducedMotion.current)
					this.#timer = setTimeout(this.show, TIME_TO_THINK);
			},
			{ threshold: 0.6 }
		);
		view.observe(question);
		return () => {
			view.disconnect();
			clearTimeout(this.#timer);
		};
	};
}
