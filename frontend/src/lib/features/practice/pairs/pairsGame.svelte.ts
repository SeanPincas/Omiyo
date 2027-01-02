// One game of Matching pairs: which meaning is turned over, and which Japanese card was tapped for it.

import type { Deal, GameWord } from '../play/dealWords.ts';
import { TurnGame } from '../play/turnGame.svelte.ts';

/** Both cards shake, and then the meaning turns back */
export const TIMES = { wrong: 1700, turnBack: 700 };

/** Both cards of a pair have the same word, so each card is an object of its own. */
export interface PairCard {
	word: GameWord;
}

const cardsOf = (words: GameWord[]): PairCard[] => words.map((word) => ({ word }));

export class PairsGame extends TurnGame<PairCard> {
	/** On the right, open from the start */
	readonly japanese: PairCard[];
	/** On the left, closed */
	readonly meanings: PairCard[];

	/** The meaning that waits for its Japanese card */
	turned = $state.raw<PairCard>();

	/** Every card is asked, so both orders are mixed already. */
	constructor({ cards, asked }: Deal, onend: () => void) {
		super(asked.length, onend);
		this.japanese = cardsOf(cards);
		this.meanings = cardsOf(asked);
	}

	/** One at a time: the next one only after this one was answered */
	turnOver(meaning: PairCard) {
		if (this.busy || this.turned || this.cues.get(meaning) === 'gone') return;
		this.turned = meaning;
	}

	async tap(card: PairCard) {
		const { turned } = this;
		if (this.busy || !turned || this.cues.get(card) === 'gone') return;
		const right = card.word === turned.word;
		this.answer(turned.word, right);

		if (right) await this.float(card, turned);
		else {
			// The pair stays, so the right card is not pointed out: that would be a hint
			this.cues.set(card, 'wrong').set(turned, 'wrong');
			await this.wait(TIMES.wrong);
			this.cues.delete(card);
			this.cues.delete(turned);
		}
		this.turned = undefined;
		if (!right) await this.wait(TIMES.turnBack);
		await this.next();
	}
}
