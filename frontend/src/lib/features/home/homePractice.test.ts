import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Word } from '#lib/types/backend.ts';
import { HomePractice } from './homePractice.svelte.ts';

const words = ['dog', 'cat', 'rain', 'sea', 'sun', 'moon', 'tree'].map(
	(meaning, index) => ({ id: index + 1, meaning }) as Word
);
const at = (time: string, date = '2026-12-27') => new Date(`${date}T${time}+08:00`);
/** Five questions: 7:00, 10:24, 13:48, 17:12 and 20:36 */
const practiceAt = (now: Date) =>
	new HomePractice(() => ({ words, timeZone: 'Asia/Manila', perDay: 5 }), now);

beforeEach(() => {
	const kept = new Map<string, string>();
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => kept.get(key) ?? null,
		setItem: (key: string, value: string) => kept.set(key, value)
	});
});

describe('HomePractice', () => {
	it('brings a new question when its time comes', () => {
		const practice = practiceAt(at('10:00:00'));
		const first = practice.question!.word.id;
		expect(practice.nextAt).toBe('10:24 AM');
		practice.tick(at('10:23:59'));
		expect(practice.question!.word.id).toBe(first);
		practice.tick(at('10:24:00'));
		expect(practice.question!.word.id).not.toBe(first);
		expect(practice.nextAt).toBe('1:48 PM');
	});

	it('waits while a fresh answer is read', () => {
		const practice = practiceAt(at('10:23:50'));
		const choice = practice.question!.choices[0];
		practice.choose(choice, at('10:23:50'));
		practice.tick(at('10:24:20'));
		expect(practice.answer).toBe(choice);
		practice.tick(at('10:24:50'));
		expect(practice.answer).toBeUndefined();
	});

	it('gives another word at once, and the timer never repeats it', () => {
		const practice = practiceAt(at('08:00:00'));
		const asked = [practice.question!.word.id];
		practice.next(at('08:01:00'));
		asked.push(practice.question!.word.id);
		practice.tick(at('10:24:00'));
		asked.push(practice.question!.word.id);
		expect(new Set(asked).size).toBe(3);
	});

	it('marks only the first answer of each part of the day', () => {
		const practice = practiceAt(at('08:00:00'));
		const { word, choices } = practice.question!;
		practice.choose(
			choices.find((choice) => choice !== word.meaning)!,
			at('08:00:00')
		);
		practice.next(at('08:01:00'));
		practice.choose(practice.question!.word.meaning, at('08:01:10'));
		expect(practice.marks).toEqual({ 0: 'wrong' });
		practice.tick(at('10:30:00'));
		practice.choose(practice.question!.word.meaning, at('10:30:10'));
		expect(practice.marks).toEqual({ 0: 'wrong', 1: 'right' });
		practice.tick(new Date('2026-12-28T08:00:00+08:00'));
		expect(practice.marks).toEqual({});
	});

	it('goes on after a refresh, but only on the same day', () => {
		const before = practiceAt(at('08:00:00'));
		before.next(at('08:00:10'));
		const choice = before.question!.choices[1];
		before.choose(choice, at('08:00:20'));

		const after = practiceAt(at('08:05:00'));
		after.recall();
		expect(after.question).toEqual(before.question);
		expect(after.answer).toBe(choice);

		const tomorrow = practiceAt(at('08:00:00', '2026-12-28'));
		tomorrow.recall();
		expect(tomorrow.answer).toBeUndefined();
	});
});
