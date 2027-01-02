import type { Translate } from './translator.ts';

/** Wait for a pause in typing, so half a sentence is not translated. */
const PAUSE = 600;

type Side = 'japanese' | 'english';

/**
 * An example sentence in Japanese and in English. While one is typed, the other fills itself in. A
 * sentence the user wrote is never replaced.
 */
export class ExamplePair {
	#texts = $state({ japanese: '', english: '' });
	/** The side that was translated, until the user changes it */
	translated = $state<Side>();
	#translate: Translate;
	#timer: ReturnType<typeof setTimeout> | undefined;
	#turn = 0;

	/** With texts it starts with an example that was already saved */
	constructor(translate: Translate, { japanese = '', english = '' } = {}) {
		this.#translate = translate;
		this.#texts = { japanese, english };
	}

	get japanese() {
		return this.#texts.japanese;
	}
	set japanese(text: string) {
		this.#type('japanese', text);
	}

	get english() {
		return this.#texts.english;
	}
	set english(text: string) {
		this.#type('english', text);
	}

	#type(side: Side, text: string) {
		const other = side === 'japanese' ? 'english' : 'japanese';
		this.#texts[side] = text;
		if (this.translated === side) this.translated = undefined;
		clearTimeout(this.#timer);
		this.#turn += 1;
		if (this.#texts[other].trim() && this.translated !== other) return;
		if (!text.trim()) {
			this.#texts[other] = '';
			this.translated = undefined;
			return;
		}
		this.#timer = setTimeout(() => void this.#fillIn(side, other, text.trim()), PAUSE);
	}

	async #fillIn(side: Side, other: Side, text: string) {
		const turn = this.#turn;
		const result = await this.#translate(text, side === 'japanese' ? 'ja' : 'en');
		if (!result || turn !== this.#turn) return; // They typed on meanwhile
		this.#texts[other] = result;
		this.translated = other;
	}
}
