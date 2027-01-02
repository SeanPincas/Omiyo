// Puts words under headings, such as "This week" or "B", so a long list stays easy to scan.

import { kanaToRomaji, toHiragana } from '#lib/japanese/kana.ts';
import type { Word } from '#lib/types/backend.ts';
import type { WordSort } from './wordQuery.ts';
import { kanaOf } from './wordText.ts';

export interface WordGroup {
	name: string;
	words: Word[];
}

const DAY_MS = 86_400_000;

/** The day where the user is, such as 2026-12-29 */
export const dayOf = (moment: string | Date, timeZone: string) =>
	new Intl.DateTimeFormat('en-CA', { timeZone, dateStyle: 'short' }).format(new Date(moment));

function whenAdded(word: Word, today: string, timeZone: string): string {
	const day = dayOf(word.created_at, timeZone);
	const age = (Date.parse(today) - Date.parse(day)) / DAY_MS;
	if (age <= 0) return 'Today';
	if (age < 7) return 'This week';
	return new Date(day).toLocaleDateString('en-US', {
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC'
	});
}

function firstLetter(text: string): string {
	const letter = text.trim()[0]?.toUpperCase() ?? '';
	return /[A-Z]/.test(letter) ? letter : 'Other';
}

/** The heading of a word when the words are not in the order they were added */
function letterOf(word: Word, sort: WordSort): string {
	const column = sort.replace('-backwards', '');
	if (column === 'alphabetical') return firstLetter(word.meaning);
	if (column === 'sound') return firstLetter(kanaToRomaji(kanaOf(word)));
	if (column === 'kanji' && !word.kanji) return 'Without kanji';
	return toHiragana(kanaOf(word))[0] ?? 'Other';
}

/** The words keep their order. A new group starts where the heading changes. */
export function groupWords(
	words: Word[],
	sort: WordSort,
	today: string,
	timeZone: string
): WordGroup[] {
	const groups: WordGroup[] = [];
	for (const word of words) {
		const byDay = sort === 'newest' || sort === 'oldest';
		const name = byDay ? whenAdded(word, today, timeZone) : letterOf(word, sort);
		const last = groups.at(-1);
		if (last?.name === name) last.words.push(word);
		else groups.push({ name, words: [word] });
	}
	return groups;
}

/** For a column: "Today", "Yesterday", "Dec 23", or "Dec 23, 2025" in another year */
export function dayAdded(word: Word, today: string, timeZone: string): string {
	const day = dayOf(word.created_at, timeZone);
	const age = (Date.parse(today) - Date.parse(day)) / DAY_MS;
	if (age <= 0) return 'Today';
	if (age === 1) return 'Yesterday';
	return new Date(day).toLocaleDateString('en-US', {
		day: 'numeric',
		month: 'short',
		year: day.slice(0, 4) === today.slice(0, 4) ? undefined : 'numeric',
		timeZone: 'UTC'
	});
}

/** "29 December 2026" */
export const dateAdded = (word: Word, timeZone: string) =>
	new Date(word.created_at).toLocaleDateString('en-GB', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		timeZone
	});
