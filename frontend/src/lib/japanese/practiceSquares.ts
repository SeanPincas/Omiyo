// How a word sits in practice squares, and which sounds go under it.

import { kanaToRomaji, splitSounds } from './kana.ts';

/** What the user wants to see under Japanese. */
export type SoundChoice = 'kana' | 'romaji' | 'both';

/** Some characters and how they sound together, such as 写 and しゃ. */
export interface Reading {
	text: string;
	kana: string;
}

export interface SoundLabel {
	/** How many squares it sits under. An English letter takes half of one. */
	squares: number;
	kana: string;
	romaji: string;
}

/** How wide one square is, on every screen. A long word scrolls sideways. */
export const SQUARE = 56;

const isLetter = (character: string) => /[ -~]/.test(character);

const squaresFor = (text: string) =>
	[...text].reduce((total, character) => total + (isLetter(character) ? 0.5 : 1), 0);

/**
 * The squares behind the text, in order: 1 is a whole square and 0.5 is half of one. Two letters
 * share a square. A letter alone before kana gets half, so the kana still fills a square of its own.
 */
export function squaresBehind(text: string): number[] {
	const squares: number[] = [];
	const characters = [...text];
	for (let index = 0; index < characters.length; index++) {
		if (!isLetter(characters[index])) squares.push(1);
		else if (index + 1 === characters.length) squares.push(1);
		else if (isLetter(characters[index + 1])) {
			squares.push(1);
			index++;
		} else squares.push(0.5);
	}
	return squares;
}

/** Where to scroll so the text cursor is in view, with a little of the word on both sides of it */
export function scrollToCursor(before: string, scrolled: number, width: number): number {
	const cursor = squaresFor(before) * SQUARE;
	const space = Math.min(SQUARE, width / 4);
	if (cursor - space < scrolled) return Math.max(0, cursor - space);
	return Math.max(scrolled, cursor + space - width);
}

/** Under kana, only romaji is worth showing. */
export function kanaLabels(kana: string, choice: SoundChoice): SoundLabel[] {
	if (choice === 'kana') return [];
	return splitSounds(kana).map(({ text, romaji }) => ({
		squares: squaresFor(text),
		kana: '',
		romaji: /[a-z]/i.test(text) ? '' : romaji
	}));
}

export function kanjiLabels(readings: Reading[], choice: SoundChoice): SoundLabel[] {
	return readings.map(({ text, kana }, index) => ({
		squares: squaresFor(text),
		kana: choice === 'romaji' ? '' : kana,
		romaji: choice === 'kana' ? '' : romajiOf(kana, readings[index + 1]?.kana ?? '')
	}));
}

/** A small っ takes its letter from the next kanji: 学校 is gak-kou. */
function romajiOf(kana: string, next: string): string {
	const last = kana.at(-1);
	if (last !== 'っ' && last !== 'ッ') return kanaToRomaji(kana);
	return kanaToRomaji(kana) + splitSounds(last + next)[0].romaji;
}

/** Whether every sound fits under its own squares. If not, show them on one line. */
export function labelsFit(labels: SoundLabel[]): boolean {
	return labels.every(
		({ squares, kana, romaji }) =>
			Math.max([...kana].length * 15, romaji.length * 8) <= squares * SQUARE
	);
}
