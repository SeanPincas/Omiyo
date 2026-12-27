// The words of the day are shown one at a time. The hours people are usually awake, from 7:00 in
// the morning to midnight, are shared evenly between them. At night the last word stays.

import { commonWords } from '#lib/features/words/commonWords.ts';
import type { KnownWord } from '#lib/features/words/wordFinder.ts';

const START = 7 * 60;
const END = 24 * 60;
const DAY_MS = 86_400_000;

export interface WordOfTheDay {
	word: KnownWord;
	/** Which of today's words it is, from 0. */
	place: number;
	/** When the next one comes, such as "12:40 PM". */
	nextAt: string;
}

/** `now` is a moment, and the time zone says which day and hour that is for the user. */
export function wordOfTheDay(now: Date, timeZone: string, perDay: number): WordOfTheDay {
	const { day, minutes } = localTime(now, timeZone);
	const beforeStart = minutes < START;
	const share = (END - START) / perDay;
	const place = beforeStart ? perDay - 1 : Math.floor((minutes - START) / share);
	const shownDay = beforeStart ? day - 1 : day;
	const next = beforeStart || place === perDay - 1 ? START : START + (place + 1) * share;

	return {
		word: commonWords[(shownDay * perDay + place) % commonWords.length],
		place,
		nextAt: clockTime(next)
	};
}

function localTime(now: Date, timeZone: string) {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone,
		year: 'numeric',
		month: 'numeric',
		day: 'numeric',
		hour: 'numeric',
		minute: 'numeric',
		hourCycle: 'h23'
	}).formatToParts(now);
	const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
	return {
		day: Date.UTC(read('year'), read('month') - 1, read('day')) / DAY_MS,
		minutes: read('hour') * 60 + read('minute')
	};
}

function clockTime(minutes: number): string {
	const whole = Math.ceil(minutes);
	const hour = Math.floor(whole / 60);
	return `${hour % 12 || 12}:${String(whole % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}
