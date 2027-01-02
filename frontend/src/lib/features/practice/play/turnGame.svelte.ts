// What every memory game has: turns, lives, and the cues on its cards.

import { SvelteMap } from 'svelte/reactivity';
import type { GameWord } from './dealWords.ts';
import { isOver, livesLeft } from './rules.ts';

/** How long each cue takes, in milliseconds. The styles of the cards and suns follow it. */
export const TIMES = {
	/** The right card floats up, with its check */
	up: 1500,
	back: 500,
	away: 900,
	/** A moment of rest before the result */
	rest: 700
};

export type Cue = 'up' | 'back' | 'gone' | 'wrong' | 'shown';

export abstract class TurnGame<Card extends object = object> {
	readonly turns: number;
	readonly #onend: () => void;
	#timer: ReturnType<typeof setTimeout> | undefined;

	/** The words that were asked so far, with how it went */
	played = $state.raw<{ word: GameWord; right: boolean }[]>([]);
	/** What the player sees on a card now */
	readonly cues = new SvelteMap<Card, Cue>();
	/** Nothing can be tapped while a cue plays */
	busy = $state(false);

	/** Right or wrong, for each turn that was played */
	answers = $derived(this.played.map(({ right }) => right));
	lives = $derived(livesLeft(this.answers));
	over = $derived.by(() => isOver(this.answers, this.turns));

	constructor(turns: number, onend: () => void) {
		this.turns = turns;
		this.#onend = onend;
	}

	/** Nothing happens any more, also when a cue was still playing */
	stop() {
		clearTimeout(this.#timer);
	}

	/** Counts the turn. Nothing can be tapped until `next`. */
	protected answer(word: GameWord, right: boolean) {
		this.busy = true;
		this.played = [...this.played, { word, right }];
	}

	/** The right cards float up with a check, go back, and leave an empty place. */
	protected async float(...cards: Card[]) {
		for (const [cue, time] of [
			['up', TIMES.up],
			['back', TIMES.back],
			['gone', TIMES.away]
		] as const) {
			for (const card of cards) this.cues.set(card, cue);
			await this.wait(time);
		}
	}

	/** The next turn can begin, or the game ends. */
	protected async next(): Promise<boolean> {
		if (this.over) {
			await this.wait(TIMES.rest);
			this.#onend();
			return false;
		}
		this.busy = false;
		return true;
	}

	protected wait(time: number) {
		return new Promise<void>((resolve) => (this.#timer = setTimeout(resolve, time)));
	}
}
