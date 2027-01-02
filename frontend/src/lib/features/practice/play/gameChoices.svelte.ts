// What is played: the form, how many turns, and words from which category. All of it is remembered for the
// next game. The form is saved in the account, the rest in this browser.

import { resolve } from '$app/paths';
import type { PreferenceChanges } from '#lib/types/backend.ts';
import type { Writing } from '../../words/writing.ts';
import { isIntensity, type Intensity } from './rules.ts';

const INTENSITY = 'omiyo-game-intensity';
const CATEGORY = 'omiyo-game-category';

export class GameChoices {
	#form = $state<Writing>('hiragana');
	#intensity = $state<Intensity>('calm');
	#categoryId = $state<number>();

	constructor(form: Writing, categoryIds: number[]) {
		this.#form = form;
		const intensity = localStorage.getItem(INTENSITY);
		if (isIntensity(intensity)) this.#intensity = intensity;
		const category = Number(localStorage.getItem(CATEGORY));
		// It may be deleted since then
		if (categoryIds.includes(category)) this.#categoryId = category;
	}

	get form() {
		return this.#form;
	}

	set form(form) {
		this.#form = form;
		const changes: PreferenceChanges = { practice_form: form };
		// Without a connection it is only not remembered
		void fetch(resolve('/(app)/preferences'), {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(changes)
		}).catch(() => undefined);
	}

	get intensity() {
		return this.#intensity;
	}

	set intensity(intensity) {
		this.#intensity = intensity;
		localStorage.setItem(INTENSITY, intensity);
	}

	get categoryId() {
		return this.#categoryId;
	}

	set categoryId(id) {
		this.#categoryId = id;
		localStorage.setItem(CATEGORY, String(id ?? ''));
	}
}
