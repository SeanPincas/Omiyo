// The words of the day are shown one at a time. partOfDay.ts says when they change.

import { commonWords } from '#lib/features/words/commonWords.ts';
import type { KnownWord } from '#lib/features/words/wordFinder.ts';
import { partOfDay } from './partOfDay.ts';

export interface WordOfTheDay {
	word: KnownWord;
	/** Which of today's words it is, from 0. */
	place: number;
	/** When the next one comes, such as "12:40 PM". */
	nextAt: string;
}

export function wordOfTheDay(now: Date, timeZone: string, perDay: number): WordOfTheDay {
	const { day, place, nextAt } = partOfDay(now, timeZone, perDay);
	return { word: commonWords[(day * perDay + place) % commonWords.length], place, nextAt };
}
