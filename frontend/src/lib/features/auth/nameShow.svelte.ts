// The name beside the sign-in scroll turns into Japanese and back, over and over, while it is in view.

import { prefersReducedMotion } from 'svelte/motion';

/** The same name in Japanese writing, from Sean's third logo idea */
export const inJapanese = { written: 'お美代', kana: 'おみよ' };

/** How long the ripple takes. RippledText.svelte uses it too. */
export const RIPPLE_TIME = 2400;
const TIME_TO_READ = 4600;

export class NameShow {
	/** The one to read now, or the one that is coming */
	japanese = $state(false);
	/** The old one ripples away while the new one comes */
	changing = $state(false);

	constructor(inView: () => boolean) {
		$effect(() => {
			if (!inView() || prefersReducedMotion.current) return;
			let timer: ReturnType<typeof setTimeout>;
			const rest = () => {
				this.changing = false;
				timer = setTimeout(change, TIME_TO_READ);
			};
			const change = () => {
				this.japanese = !this.japanese;
				this.changing = true;
				timer = setTimeout(rest, RIPPLE_TIME);
			};
			rest();
			// Out of view it is the name again, for the next time
			return () => {
				clearTimeout(timer);
				this.changing = this.japanese = false;
			};
		});
	}
}
