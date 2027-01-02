import { finishKana, toHiragana, typeKana } from '#lib/japanese/kana.ts';
import type { Reading } from '#lib/japanese/practiceSquares.ts';
import type { Word } from '#lib/types/backend.ts';
import { inWriting, writingUsed, type Writing } from './writing.ts';
import { hasKanji, type KnownWord, type WordFinder } from './wordFinder.ts';
import { kanaOf, writingOf } from './wordText.ts';

/** Wait for a pause in typing, so the dictionary is not asked for every letter. */
const PAUSE = 150;

/** A row in the list. The last row keeps the sound without a kanji. */
export type Suggestion = KnownWord | 'no kanji';

/** In kana many words look the same, so there the meaning counts too */
const isSameWord = (one: KnownWord, other: KnownWord) =>
	one.written === other.written && (hasKanji(one.written) || one.meaning === other.meaning);

/**
 * How a word is written, while it is being added: type the sound, pick the kanji, and the
 * meaning fills in. The user can also type every part by hand. With a chosen writing, every word is
 * offered in that writing only.
 */
export class WordWriting {
	/** `any` offers kanji and the sound without kanji together. */
	#writing = $state<Writing | 'any'>('any');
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
	/** Picked by itself as soon as it is in the list */
	#wanted: { written?: string; meaning?: string } | undefined;

	constructor(finder: WordFinder, writing: Writing | 'any' = 'any') {
		this.#finder = finder;
		this.#writing = writing;
	}

	get writing() {
		return this.#writing;
	}

	/** The same word in another writing. Its meaning goes along, so 白 becomes しろ, white. */
	writeIn(writing: Writing) {
		if (writing === this.#writing) return;
		const meaning = this.#picked?.meaning;
		this.#writing = writing;
		this.kanji = '';
		this.typeKana(writing === 'kanji' ? toHiragana(this.kana) : this.kana);
		if (meaning) this.#wanted = { meaning };
	}

	/** Starts with a saved word, to change it. It is the picked one, among the others with its sound. */
	static of(word: Word, finder: WordFinder): WordWriting {
		const own: KnownWord = { written: writingOf(word), kana: kanaOf(word), meaning: word.meaning };
		const writing = new WordWriting(finder, writingUsed(own.written));
		writing.kana = own.kana;
		writing.kanji = word.kanji ?? '';
		writing.meaning = own.meaning;
		writing.#lookUp(
			own.kana,
			(kana) => finder.bySound(kana),
			(words) => {
				const others = writing
					.#offer(words)
					.filter((other) => other === 'no kanji' || !isSameWord(other, own));
				writing.#showPicked(own, others);
			}
		);
		writing.#showPicked(own);
		return writing;
	}

	#showPicked(word: KnownWord, others: Suggestion[] = []) {
		this.suggestions = [word, ...others];
		this.choice = this.suggestions[0];
		this.result = 'found';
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

	/** Starts with a word that was already chosen, such as 鳥 or only とり. */
	startWith({ kana, written }: { kana: string; written: string }) {
		this.#writing = writingUsed(written);
		this.typeKana(kana);
		this.#wanted = { written };
	}

	/** Returns the text to show and where the cursor goes. */
	typeKana(text: string, cursor = text.length): { text: string; cursor: number } {
		const letters = typeKana(text, cursor);
		const typed = { ...letters, text: this.#written(letters.text) };
		// A kanji that was typed by hand belonged to the sound before
		if (this.#writing === 'kanji' && finishKana(typed.text) !== finishKana(this.kana))
			this.kanji = '';
		this.kana = typed.text;
		this.#forgetPicked();
		this.#lookUp(
			finishKana(this.kana),
			// A Japanese keyboard may put the kanji here. Then offer that word.
			(typed) => (hasKanji(typed) ? this.#finder.byWriting(typed) : this.#finder.bySound(typed)),
			(words) => {
				this.suggestions = this.#offer(words);
				this.result = this.suggestions.length ? 'found' : 'not found';
				this.show();
				this.#pickWanted();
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
			this.kana = this.#written(finishKana(this.kana));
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
		if (this.kana) this.kana = this.#written(finishKana(this.kana));
	}

	#pickWanted() {
		const wanted = this.#wanted;
		if (!wanted) return;
		const fits = this.suggestions.filter(
			(word) =>
				word !== 'no kanji' &&
				(wanted.written ? word.written === wanted.written : word.meaning === wanted.meaning)
		);
		// しろ can be white or castle. Only the user knows which.
		if (fits.length === 1) this.pick(fits[0]);
	}

	/** Kana in the chosen writing */
	#written(kana: string): string {
		return this.#writing === 'any' ? kana : inWriting(kana, this.#writing);
	}

	#offer(words: KnownWord[]): Suggestion[] {
		if (this.#writing === 'any') {
			const keepSound = words.some((word) => hasKanji(word.written)) && !hasKanji(this.kana);
			return keepSound ? [...words, 'no kanji'] : words;
		}
		if (this.#writing === 'kanji') return words.filter((word) => hasKanji(word.written));
		// In kana many kanji look the same, so every meaning is there once
		return words
			.filter((word, place) => words.findIndex(({ meaning }) => meaning === word.meaning) === place)
			.map(({ kana, meaning }) => {
				const written = this.#written(kana);
				return { written, kana: written, meaning };
			});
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
		this.#wanted = undefined;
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
