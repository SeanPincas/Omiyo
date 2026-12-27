import { describe, expect, it } from 'vitest';
import { commonWords } from '#lib/features/words/commonWords.ts';
import { hasKanji } from '#lib/features/words/wordFinder.ts';
import { wordOfTheDay } from './wordOfTheDay.ts';

/** A time on 27 December 2026 in Manila, 8 hours ahead of UTC */
const manila = (time: string, perDay = 3) =>
	wordOfTheDay(new Date(`2026-12-27T${time}:00+08:00`), 'Asia/Manila', perDay);

describe('wordOfTheDay', () => {
	it('shares 7:00 to midnight between three words', () => {
		expect(manila('07:00')).toMatchObject({ place: 0, nextAt: '12:40 PM' });
		expect(manila('12:39')).toMatchObject({ place: 0 });
		expect(manila('12:40')).toMatchObject({ place: 1, nextAt: '6:20 PM' });
		expect(manila('18:20')).toMatchObject({ place: 2, nextAt: '7:00 AM' });
		expect(manila('23:59')).toMatchObject({ place: 2 });
	});

	it('changes five words every 3 hours and 24 minutes', () => {
		expect(manila('07:00', 5).nextAt).toBe('10:24 AM');
		expect(manila('10:24', 5)).toMatchObject({ place: 1, nextAt: '1:48 PM' });
	});

	it('keeps the last word during the night', () => {
		const evening = manila('23:30').word;
		const night = wordOfTheDay(new Date('2026-12-28T03:00:00+08:00'), 'Asia/Manila', 3);
		expect(night).toEqual({ word: evening, place: 2, nextAt: '7:00 AM' });
	});

	it('shows different words on one day and on the next', () => {
		const words = ['08:00', '13:00', '20:00'].map((time) => manila(time).word);
		const tomorrow = wordOfTheDay(new Date('2026-12-28T08:00:00+08:00'), 'Asia/Manila', 3).word;
		expect(new Set([...words, tomorrow]).size).toBe(4);
	});
});

it('every common word has a kanji, kana and a meaning, and is there once', () => {
	for (const { written, kana, meaning } of commonWords) {
		expect(hasKanji(written)).toBe(true);
		expect(kana).toMatch(/^[ぁ-ゖ]+$/);
		expect(meaning).toBeTruthy();
	}
	expect(new Set(commonWords.map((word) => word.written)).size).toBe(commonWords.length);
});
