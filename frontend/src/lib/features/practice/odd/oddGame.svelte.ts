// One game of Odd one out: which four lanterns hang there, and which one was tapped.

import type { GameWord } from '../play/dealWords.ts';
import { TIMES as SHARED, TurnGame } from '../play/turnGame.svelte.ts';
import type { Lanterns } from './dealLanterns.ts';

/** Long enough to read why: what the odd one means, and what the others share */
export const TIMES = { right: 3000, wrong: 3800 };

export class OddGame extends TurnGame<GameWord> {
	readonly #dealt: Lanterns[];

	/** The turn that is asked. After an answer it stays until the cue is over. */
	turn = $state(0);
	lanterns = $derived.by(() => this.#dealt[this.turn]);

	constructor(dealt: Lanterns[], onend: () => void) {
		super(dealt.length, onend);
		this.#dealt = dealt;
	}

	async tap(lantern: GameWord) {
		if (this.busy) return;
		const { odd } = this.lanterns;
		this.answer(odd, lantern === odd);

		if (lantern === odd) {
			this.cues.set(odd, 'up');
			await this.wait(TIMES.right);
			this.cues.set(odd, 'back');
			await this.wait(SHARED.back);
		} else {
			this.cues.set(lantern, 'wrong').set(odd, 'shown');
			await this.wait(TIMES.wrong);
		}
		// The cues stay, so the lanterns leave the way they are
		if (await this.next()) this.turn += 1;
	}
}
