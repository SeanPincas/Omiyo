// Shows the two answers in turn, again and again while the question is in view. Between them the place
// stays empty for a moment, so there is time to think. A click on the question starts with an answer.

import { prefersReducedMotion } from 'svelte/motion';

const EMPTY = 1500;
const SHOWN = 3000;
/** An answer disappears in this time. ReviewAnswer.svelte uses it too. */
export const FADE = 500;

/** First how it sounds, then what it means */
export type Answer = 'sound' | 'meaning';

export class AnswerShow {
	shown = $state<Answer>();
	#timer: ReturnType<typeof setTimeout> | undefined;
	#repeats = false;

	/** Someone asks for the answers */
	show = () => this.#open('sound');

	#open(answer: Answer) {
		clearTimeout(this.#timer);
		this.shown = answer;
		this.#timer = setTimeout(() => {
			this.shown = undefined;
			if (answer === 'sound') this.#wait('meaning', FADE + EMPTY);
			else if (this.#repeats) this.#wait('sound', FADE + EMPTY);
		}, SHOWN);
	}

	#wait(next: Answer, time: number) {
		clearTimeout(this.#timer);
		this.#timer = setTimeout(() => this.#open(next), time);
	}

	/** Attach to the element with the question */
	run = (question: HTMLElement) => {
		const view = new IntersectionObserver(
			(changes) => {
				// A busy page can report several changes at once. Only the last one is true now.
				const inView = !!changes.at(-1)?.isIntersecting;
				if (prefersReducedMotion.current || inView === this.#repeats) return;
				this.#repeats = inView;
				if (inView && !this.shown) this.#wait('sound', EMPTY);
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
