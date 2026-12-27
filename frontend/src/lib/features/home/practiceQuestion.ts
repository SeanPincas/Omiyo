// The small practice on the Home page: one of the user's own words, and three meanings.

import type { Word } from '#lib/types/backend.ts';

const CHOICES = 3;

export interface Question {
	word: Word;
	choices: string[];
}

/**
 * The question for this turn, or nothing when there are too few words. The same day and turn always
 * give the same question, so the server and the browser agree on it.
 */
export function questionFor(words: Word[], day: string, turn: number): Question | undefined {
	if (words.length === 0) return undefined;
	const mixed = mix(words, day);
	const word = mixed[turn % mixed.length];
	// By their lowercase form, so "Dog" and "dog" are not both offered
	const others = new Map(
		[...mixed.slice(turn % mixed.length), ...mixed].map(({ meaning }) => [
			meaning.toLowerCase(),
			meaning
		])
	);
	others.delete(word.meaning.toLowerCase());
	if (others.size < CHOICES - 1) return undefined;
	const wrong = [...others.values()].slice(0, CHOICES - 1);
	return { word, choices: mix([word.meaning, ...wrong], `${day} ${turn}`) };
}

/** Puts things in an order that looks random, but is the same for the same key. */
function mix<T extends string | { id: number }>(things: T[], key: string): T[] {
	const place = (thing: T) => numberFrom(key + (typeof thing === 'string' ? thing : thing.id));
	return things.toSorted((a, b) => place(a) - place(b));
}

/** FNV-1a, a short way to turn text into a number */
function numberFrom(text: string): number {
	let number = 0x811c9dc5;
	for (const character of text) {
		number = Math.imul(number ^ character.codePointAt(0)!, 0x01000193);
	}
	return (number ^ (number >>> 15)) >>> 0;
}
