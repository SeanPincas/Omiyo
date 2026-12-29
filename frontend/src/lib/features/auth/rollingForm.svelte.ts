// When the scroll with the sign-in form is rolled up. It starts rolled up and opens when the form is
// there. To change the form it rolls up, the painting behind it moves to its other half, and only when
// that has settled the scroll opens again.

import { untrack } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';
import { ROLL_TIME } from '#lib/components/ui/rollTime.ts';
import { whenFormIsIn } from './whenFormIsIn.ts';

/** How long the painting on the sign-in page moves, after the scroll is rolled up */
export const GLIDE_TIME = 1400;
/** A short rest, so nobody sees the form change or the scroll open too early */
const REST = 80;

export class RollingForm {
	/** The form on the paper: creating an account, or logging in */
	creating = $state(false);
	#opened = $state(false);
	#changing = $state(false);
	readonly rolled = $derived(!this.#opened || this.#changing);

	/** `wanted` is the chosen tab. `glide` is how long the painting behind the scroll moves. */
	constructor(wanted: () => boolean, glide: () => number) {
		let last = untrack(wanted);
		this.creating = last;

		$effect(() => {
			const next = wanted();
			if (next === last) return;
			last = next;
			this.#changing = true;
			const still = prefersReducedMotion.current;
			const closed = still ? 0 : ROLL_TIME + REST;
			const timers = [
				setTimeout(() => (this.creating = next), closed),
				setTimeout(() => (this.#changing = false), closed + (still ? 0 : untrack(glide)))
			];
			return () => timers.forEach(clearTimeout);
		});
	}

	/** Attach to the element Clerk puts its form in */
	openWhenReady = (form: HTMLElement) => whenFormIsIn(form, () => (this.#opened = true));
}
