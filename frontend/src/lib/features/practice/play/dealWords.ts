// Which words are in a game: first the saved ones, then easy ones that Omiyo adds.

import { kanaToRomaji } from '#lib/japanese/kana.ts';
import type { Category, NewToLearnWord, Word } from '#lib/types/backend.ts';
import { writingUsed, type Writing } from '../../words/writing.ts';
import { addedWords, type AddedWord } from './addedWords.ts';

export interface GameWord {
	/** What the card shows */
	written: string;
	kana: string;
	/** In English letters */
	sound: string;
	meaning: string;
	/** The name of its category */
	category?: string;
	/** Of a saved word */
	id?: number;
	/** Of a word that Omiyo added, to keep it for later */
	added?: NewToLearnWord;
}

export interface Source {
	words: Word[];
	categories: Category[];
	form: Writing;
	/** Nothing means all of them */
	categoryId?: number;
}

/** A longer word does not fit on a card. */
const LONGEST = 7;

/** The word in the form that is played, or nothing when it has none */
function writtenIn(form: Writing, kanji: string | null, kana: string): string | undefined {
	if (form === 'kanji') return kanji ?? undefined;
	return writingUsed(kana) === form ? kana : undefined;
}

const fits = (written: string | undefined): written is string =>
	!!written && written.length <= LONGEST;

/** What is dealt for one game: all its cards, and which of them are asked */
export interface Deal {
	cards: GameWord[];
	asked: GameWord[];
}

const onceBy = (key: (word: GameWord) => string) => (words: GameWord[]) => [
	...new Map(words.map((word) => [key(word), word] as const)).values()
];
/** Two cards that look the same would both be right, so each writing is there once. */
const once = onceBy(({ written }) => written);
/** The same for two words with one meaning */
const meaningOf = ({ meaning }: { meaning: string }) => meaning.trim().toLowerCase();
const onceMeant = onceBy(meaningOf);

/** The saved words that can be played */
export function savedFor({ words, categories, form, categoryId }: Source): GameWord[] {
	return once(
		words
			.filter(({ category_id }) => categoryId === undefined || category_id === categoryId)
			.flatMap((word) => {
				const kana = word.hiragana ?? word.katakana ?? '';
				const written = writtenIn(form, word.kanji, kana);
				if (!fits(written)) return [];
				return {
					written,
					kana,
					sound: kanaToRomaji(kana),
					meaning: word.meaning,
					category: categories.find(({ id }) => id === word.category_id)?.name,
					id: word.id
				};
			})
	);
}

export function shuffle<T>(items: T[], random: () => number): T[] {
	const mixed = [...items];
	for (let last = mixed.length - 1; last > 0; last -= 1) {
		const other = Math.floor(random() * (last + 1));
		[mixed[last], mixed[other]] = [mixed[other], mixed[last]];
	}
	return mixed;
}

function toGameWord(word: AddedWord, written: string, categories: Category[]): GameWord {
	const { kanji, kana, meaning } = word;
	const hiragana = writingUsed(kana) === 'hiragana';
	return {
		written,
		kana,
		sound: kanaToRomaji(kana),
		meaning,
		category: word.category,
		added: {
			kanji,
			hiragana: hiragana ? kana : null,
			katakana: hiragana ? null : kana,
			meaning,
			category_id: categories.find(({ name }) => name === word.category)?.id ?? null
		}
	};
}

/** Omiyo's own words in the form that is played, without the ones that are saved already */
export function addedFor({ words, categories, form }: Source): GameWord[] {
	const known = new Set(words.flatMap((word) => [word.kanji, word.hiragana, word.katakana]));
	return addedWords.flatMap((word) => {
		const written = writtenIn(form, word.kanji, word.kana);
		if (!fits(written) || known.has(written) || known.has(word.kanji ?? word.kana)) return [];
		return toGameWord(word, written, categories);
	});
}

/** `count` words for the cards, and which of them are asked. Saved words are asked first. */
export function dealWords(
	source: Source,
	count: number,
	turns: number,
	random = Math.random
): Deal {
	const saved = onceMeant(shuffle(savedFor(source), random)).slice(0, count);
	const meant = new Set(saved.map(meaningOf));

	const { categories, categoryId } = source;
	const category = categories.find(({ id }) => id === categoryId)?.name;
	const candidates = shuffle(addedFor(source), random).filter(
		(word) => !meant.has(meaningOf(word))
	);
	// The words of the chosen category first. Too few there: words of other categories too.
	const added = onceMeant(
		once([
			...candidates.filter((word) => word.category === category),
			...candidates.filter((word) => word.category !== category)
		])
	).slice(0, count - saved.length);

	return {
		cards: shuffle([...saved, ...added], random),
		asked: shuffle([...saved, ...added].slice(0, turns), random)
	};
}
