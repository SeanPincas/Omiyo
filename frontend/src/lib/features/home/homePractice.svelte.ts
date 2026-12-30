// The small practice on Home. A new question comes a few times a day, and "Next word" brings one at
// once. Only this browser remembers how it went, and only for today.
/* eslint-disable svelte/prefer-svelte-reactivity -- the dates here are moments that never change */

import type { Word } from '#lib/types/backend.ts';
import { partOfDay } from './partOfDay.ts';
import { questionFor, type Question } from './practiceQuestion.ts';

const REMEMBERED = 'omiyo-home-practice';
/** An answer can be read this long before a new question takes its place. */
const READING_TIME = 60_000;

export type Mark = 'right' | 'wrong';
type Marks = Record<number, Mark | undefined>;

/** What this browser keeps */
interface Remembered {
	day: number;
	perDay: number;
	place: number;
	extra: number;
	answer?: string;
	marks: Marks;
}

interface Settings {
	words: Word[];
	timeZone: string;
	perDay: number;
}

export class HomePractice {
	#settings: () => Settings;
	#part = $state.raw({ day: 0, place: 0, nextAt: '' });
	/** How often "Next word" was chosen today */
	#extra = $state(0);
	#answer = $state<string>();
	#answeredAt = 0;
	/** How the first answer in each part of the day went */
	#marks = $state.raw<Marks>({});

	#asked?: { turn: string; question: Question };

	/** A new word on the page mixes all questions again, but the one that is asked now stays. */
	question = $derived.by(() => {
		const { words } = this.#settings();
		const day = String(this.#part.day);
		const place = this.#part.place + this.#extra;
		const turn = `${day} ${place}`;
		const asked = this.#asked?.turn === turn ? this.#asked.question : undefined;
		if (
			asked &&
			words.some(({ id, meaning }) => id === asked.word.id && meaning === asked.word.meaning)
		)
			return asked;
		const question = questionFor(words, day, place);
		this.#asked = question && { turn, question };
		return question;
	});
	/** What was chosen, or nothing yet */
	answer = $derived(this.question?.choices.find((choice) => choice === this.#answer));

	constructor(settings: () => Settings, now = new Date()) {
		this.#settings = settings;
		this.#part = this.#partAt(now);
	}

	get nextAt() {
		return this.#part.nextAt;
	}

	get place() {
		return this.#part.place;
	}

	get marks() {
		return this.#marks;
	}

	/** Brings the next question when its time has come. */
	tick(now = new Date()) {
		if (this.#answer && now.getTime() - this.#answeredAt < READING_TIME) return;
		this.#moveTo(now);
	}

	choose(choice: string, now = new Date()) {
		this.#answer = choice;
		this.#answeredAt = now.getTime();
		const mark = choice === this.question?.word.meaning ? 'right' : 'wrong';
		this.#marks = { [this.place]: mark, ...this.#marks };
		this.#remember();
	}

	next(now = new Date()) {
		if (!this.#moveTo(now)) this.#extra += 1;
		this.#answer = undefined;
		this.#remember();
	}

	/** Goes on where this browser left off, if that was today. */
	recall() {
		const text = localStorage.getItem(REMEMBERED);
		if (!text) return;
		const { day, perDay, place, extra, answer, marks } = JSON.parse(text) as Remembered;
		if (day !== this.#part.day || perDay !== this.#settings().perDay) return;
		this.#extra = extra;
		this.#marks = marks;
		if (place === this.place) this.#answer = answer;
	}

	#partAt(now: Date) {
		const { timeZone, perDay } = this.#settings();
		return partOfDay(now, timeZone, perDay);
	}

	/** Says whether it is another part of the day than before. */
	#moveTo(now: Date): boolean {
		const part = this.#partAt(now);
		const { day, place } = this.#part;
		if (part.day === day && part.place === place) return false;
		if (part.day !== day) {
			this.#extra = 0;
			this.#marks = {};
		}
		this.#part = part;
		this.#answer = undefined;
		return true;
	}

	#remember() {
		const { day, place } = this.#part;
		const remembered: Remembered = {
			day,
			perDay: this.#settings().perDay,
			place,
			extra: this.#extra,
			answer: this.#answer,
			marks: this.#marks
		};
		localStorage.setItem(REMEMBERED, JSON.stringify(remembered));
	}
}
