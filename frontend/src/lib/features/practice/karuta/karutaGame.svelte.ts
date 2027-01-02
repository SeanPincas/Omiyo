// One game of Karuta: which card is asked, and what was tapped.

import type { Deal, GameWord } from '../play/dealWords.ts';
import { TurnGame } from '../play/turnGame.svelte.ts';

/** The wrong card shakes, and the right one is pointed out */
const WRONG = 2800;

export class KarutaGame extends TurnGame<GameWord> {
	readonly cards: GameWord[];
	readonly #asked: GameWord[];

	/** The turn that is asked. After an answer it stays until the cue is over. */
	turn = $state(0);
	word = $derived.by(() => this.#asked[this.turn]);

	constructor({ cards, asked }: Deal, onend: () => void) {
		super(asked.length, onend);
		this.cards = cards;
		this.#asked = asked;
	}

	async tap(card: GameWord) {
		if (this.busy || this.cues.get(card) === 'gone') return;
		const { word } = this;
		this.answer(word, card === word);

		if (card === word) await this.float(card);
		else {
			this.cues.set(card, 'wrong').set(word, 'shown');
			await this.wait(WRONG);
			this.cues.delete(card);
			this.cues.delete(word);
		}
		if (await this.next()) this.turn += 1;
	}
}
