import { finishKana, typeKana } from '#lib/japanese/kana.ts';
import type { Reading } from '#lib/japanese/practiceSquares.ts';
import { hasKanji, type KnownWord, type WordFinder } from './wordFinder.ts';

/** Wait for a pause in typing, so the dictionary is not asked for every letter. */
const PAUSE = 150;

/** A row in the list. The last row keeps the sound without a kanji. */
export type Suggestion = KnownWord | 'no kanji';

/**
 * How a word is written, while it is being added: type the sound, pick the kanji, and the
 * meaning fills in. The user can also type every part by hand.
 */
export class WordWriting {
	kana = $state('');
	kanji = $state('');
	meaning = $state('');

	/** Rows of the list, and the one reached with the arrow keys. */
	suggestions = $state.raw<Suggestion[]>([]);
	active = $state(0);
	open = $state(false);

	/** The row that was picked, until something else is typed. */
	choice = $state.raw<Suggestion>();

	/** Still looking, so Enter must not send the form yet. */
	looking = $state(false);
	result = $state<'none yet' | 'found' | 'not found' | 'failed'>('none yet');

	#picked = $state.raw<KnownWord>();
	#finder: WordFinder;
	#timer: ReturnType<typeof setTimeout> | undefined;
	#search = 0;

	constructor(finder: WordFinder) {
		this.#finder = finder;
	}

	/** How each part of the kanji sounds. */
	get readings(): Reading[] {
		if (!this.kanji) return [];
		if (this.#picked?.readings) return this.#picked.readings;
		const kana = finishKana(this.kana);
		return kana && !hasKanji(kana) ? [{ text: this.kanji, kana }] : [];
	}

	get meaningIsFilledIn(): boolean {
		return !!this.#picked && this.meaning === this.#picked.meaning;
	}

	/** Returns the text to show and where the cursor goes. */
	typeKana(text: string, cursor = text.length): { text: string; cursor: number } {
		const typed = typeKana(text, cursor);
		this.kana = typed.text;
		this.#forgetPicked();
		this.#lookUp(
			finishKana(this.kana),
			// A Japanese keyboard may put the kanji here. Then offer that word.
			(typed) => (hasKanji(typed) ? this.#finder.byWriting(typed) : this.#finder.bySound(typed)),
			(words) => {
				const keepSound = words.some((word) => hasKanji(word.written)) && !hasKanji(this.kana);
				this.suggestions = keepSound ? [...words, 'no kanji'] : words;
				this.result = words.length ? 'found' : 'not found';
				this.show();
			}
		);
		return typed;
	}

	/** A Japanese keyboard is still choosing, so only keep what it shows. */
	keepKana(text: string) {
		this.#stopLooking();
		this.kana = text;
	}

	/** For people whose keyboard already gives them kanji. */
	typeKanji(text: string) {
		this.kanji = text;
		if (this.#picked && this.meaningIsFilledIn) this.meaning = '';
		this.#picked = undefined;
		this.open = false;
		this.#lookUp(
			text.trim(),
			(written) => this.#finder.byWriting(written),
			(words) => {
				// 人気 can be にんき or ひとけ. Only fill in when there is no doubt.
				if (words.length === 1 && [words[0].kana, ''].includes(finishKana(this.kana))) {
					this.#use(words[0]);
				}
			}
		);
	}

	pick(suggestion: Suggestion) {
		this.choice = suggestion;
		if (suggestion === 'no kanji') {
			this.kana = finishKana(this.kana);
			this.#forgetPicked();
			this.kanji = '';
		} else {
			this.#use(suggestion);
		}
		this.open = false;
	}

	show() {
		if (this.suggestions.length === 0) return;
		this.active = 0;
		this.open = true;
	}

	/** Call when the user leaves the sound box. */
	finish() {
		this.open = false;
		if (this.kana) this.kana = finishKana(this.kana);
	}

	#use(word: KnownWord) {
		// Never replace a meaning the user wrote.
		if (!this.meaning || this.meaningIsFilledIn) this.meaning = word.meaning;
		this.kana = word.kana;
		this.kanji = hasKanji(word.written) ? word.written : '';
		this.#picked = word;
	}

	/** The sound changed, so what the dictionary filled in no longer fits. */
	#forgetPicked() {
		if (!this.#picked) return;
		if (this.meaningIsFilledIn) this.meaning = '';
		if (this.kanji === this.#picked.written) this.kanji = '';
		this.#picked = undefined;
	}

	#stopLooking() {
		clearTimeout(this.#timer);
		this.choice = undefined;
		this.#search += 1;
		this.looking = false;
		this.suggestions = [];
		this.result = 'none yet';
		this.open = false;
	}

	#lookUp(
		text: string,
		find: (text: string) => Promise<KnownWord[]>,
		use: (words: KnownWord[]) => void
	) {
		this.#stopLooking();
		// Letters mean a sound is not complete yet.
		if (!text || /[a-z]/i.test(text)) return;

		this.looking = true;
		this.#timer = setTimeout(() => void this.#ask(find(text), use), PAUSE);
	}

	async #ask(answer: Promise<KnownWord[]>, use: (words: KnownWord[]) => void) {
		const search = this.#search;
		// If the dictionary fails, the user can still write everything by hand.
		const words = await answer.catch(() => undefined);
		if (search !== this.#search) return; // They typed something else meanwhile

		this.looking = false;
		if (words) use(words);
		else this.result = 'failed';
	}
}
