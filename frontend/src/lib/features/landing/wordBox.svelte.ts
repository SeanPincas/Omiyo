// What the visitor types and picks in the word box, and which words it offers.

import { finishKana, typeKana } from '#lib/japanese/kana.ts';
import { inWriting, type Writing } from '#lib/features/words/writing.ts';
import { ownWords, problemWith, samples, type FirstWord } from './firstWord.ts';

export class WordBoxState {
	#writing = $state<Writing>('hiragana');
	/** The kana in the box */
	kana = $state(samples.hiragana[0].kana);
	/** Stays when a sample word is picked, so the visitor can come back to it */
	#typed = $state('');
	/** The picked word, as it is written */
	picked = $state<string | undefined>(samples.hiragana[0].written);

	readonly problem = $derived(problemWith(this.kana));
	readonly #samples = $derived(samples[this.#writing]);
	readonly own = $derived(
		ownWords(this.#typed, this.#writing).filter(({ written }) =>
			this.#samples.every((sample) => sample.written !== written)
		)
	);
	readonly offered = $derived([...this.own, ...this.#samples]);
	/** Typed, but no kanji is known for this sound */
	readonly unknown = $derived(
		this.#writing === 'kanji' && !!this.kana.trim() && !this.problem && !this.picked
	);

	get writing(): Writing {
		return this.#writing;
	}

	/** Their own word goes along to the other writing. A sample makes room for the first one there. */
	set writing(writing: Writing) {
		const own = this.kana === this.#typed && !!this.kana.trim();
		this.#writing = writing;
		if (own) {
			this.#write(this.kana);
		} else {
			this.#typed = inWriting(this.#typed, writing);
			this.pick(this.#samples[0].written);
		}
	}

	#write(text: string) {
		this.kana = this.#typed = inWriting(text, this.#writing);
		this.picked = ownWords(this.#typed, this.#writing)[0]?.written;
	}

	/** Gives the text to show, and where the text cursor goes. */
	type(text: string, cursor?: number): { text: string; cursor: number } {
		const typed = typeKana(text, cursor);
		this.#write(typed.text);
		return { text: this.kana, cursor: typed.cursor };
	}

	/** A Japanese keyboard is still choosing, so its text stays as it is. */
	keep(text: string) {
		this.kana = this.#typed = text;
		this.picked = ownWords(text, this.#writing)[0]?.written;
	}

	pick(written: string) {
		const word = this.offered.find((word) => word.written === written);
		if (!word) return;
		this.picked = written;
		// 橋 and 箸 sound the same, so what they typed stays
		this.kana = this.own.includes(word) ? this.#typed : word.kana;
	}

	/** A waiting n becomes ん. A sample word has nothing to finish. */
	finish() {
		if (this.kana !== this.#typed) return;
		const picked = this.picked;
		this.#write(finishKana(this.kana));
		if (picked && this.offered.some(({ written }) => written === picked)) this.picked = picked;
	}

	/** What goes along to Home, or nothing while it cannot be read. */
	get word(): FirstWord | undefined {
		if (!this.kana.trim() || this.problem) return undefined;
		const kana = finishKana(this.kana);
		return { kana, written: this.#writing === 'kanji' ? (this.picked ?? kana) : kana };
	}
}
