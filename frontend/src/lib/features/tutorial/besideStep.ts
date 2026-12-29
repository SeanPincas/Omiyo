import type { AddWordStep } from '#lib/features/words/addWordStep.ts';

/** The part of AddWord.svelte that belongs to each step */
const PART: Record<AddWordStep, string> = {
	sound: '.sound',
	pick: '.kanji',
	meaning: '.pair',
	category: '.pair',
	save: '.save'
};

/** Keeps `--beside` on the element at the height of the part that is next, inside `form`. */
export function besideStep(form: HTMLElement, step: AddWordStep) {
	return (note: HTMLElement) => {
		const follow = () => {
			const part = form.querySelector<HTMLElement>(PART[step]);
			if (!part) return;
			const top = part.getBoundingClientRect().top - form.getBoundingClientRect().top;
			const most = form.clientHeight - note.offsetHeight;
			note.style.setProperty('--beside', `${Math.max(0, Math.min(top, most))}px`);
		};
		const sizes = new ResizeObserver(follow);
		sizes.observe(form);
		sizes.observe(note);
		return () => sizes.disconnect();
	};
}
