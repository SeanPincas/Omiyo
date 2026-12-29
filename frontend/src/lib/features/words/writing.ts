// The three ways to write a Japanese word. The user chooses one before typing.

import { toHiragana, toKatakana } from '#lib/japanese/kana.ts';
import { hasKanji } from '#lib/japanese/scripts.ts';

export const writings = [
	{ value: 'hiragana', text: 'Hiragana', sign: 'あ' },
	{ value: 'katakana', text: 'Katakana', sign: 'ア' },
	{ value: 'kanji', text: 'Kanji', sign: '漢' }
] as const;

export type Writing = (typeof writings)[number]['value'];

export const isWriting = (text: unknown): text is Writing =>
	writings.some(({ value }) => value === text);

/** Kanji are typed in hiragana or katakana, so there the kana stay as they are. */
export function inWriting(kana: string, writing: Writing): string {
	if (writing === 'hiragana') return toHiragana(kana);
	return writing === 'katakana' ? toKatakana(kana) : kana;
}

/** The writing of a word that is already there */
export function writingUsed(written: string): Writing {
	if (hasKanji(written)) return 'kanji';
	return toHiragana(written) === written ? 'hiragana' : 'katakana';
}

const LAST_USED = 'omiyo-writing';

/** The browser remembers the last choice for the next word. */
export function lastWriting(): Writing {
	const last = localStorage.getItem(LAST_USED);
	return isWriting(last) ? last : 'hiragana';
}

export const keepWriting = (writing: Writing) => localStorage.setItem(LAST_USED, writing);
