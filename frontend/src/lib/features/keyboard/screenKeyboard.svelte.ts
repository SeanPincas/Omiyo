// The on-screen keyboard: open or closed, what is on its keys, and the field it types into.

import { tick } from 'svelte';
import { layouts, type Layout } from './keys.ts';
import { withMark, type Mark } from './marks.ts';
import {
	changeLast,
	enter,
	erase,
	insert,
	isTextField,
	TEXT_FIELDS,
	type TextField
} from './typeInto.ts';

const KEPT = 'omiyo-keyboard';

export class ScreenKeyboard {
	open = $state(false);
	#layout = $state<Layout>('hiragana');
	#light = $state(false);
	/** Only for the next letter */
	shift = $state(false);
	/** The field that was used last */
	#field = $state.raw<TextField>();

	get layout(): Layout {
		return this.#layout;
	}

	set layout(layout: Layout) {
		this.#layout = layout;
		this.shift = false;
		this.#keep();
	}

	get light(): boolean {
		return this.#light;
	}

	set light(light: boolean) {
		this.#light = light;
		this.#keep();
	}

	/** The browser remembers the keys and the colors. */
	#keep() {
		try {
			localStorage.setItem(KEPT, JSON.stringify({ layout: this.#layout, light: this.#light }));
		} catch {
			// Without storage it starts with hiragana in the dark again
		}
	}

	remember() {
		try {
			const kept = JSON.parse(localStorage.getItem(KEPT) ?? '{}') as Record<string, unknown>;
			this.#layout = layouts.find(({ layout }) => layout === kept.layout)?.layout ?? 'hiragana';
			this.#light = kept.light === true;
		} catch {
			// The same as above
		}
	}

	/** Follows the field that is used on the page. */
	follow = (event: FocusEvent) => {
		if (isTextField(event.target)) this.#field = event.target;
	};

	/** The field to type into: the last one, or the first one that is in sight. */
	get field(): TextField | undefined {
		const scope = [...document.querySelectorAll('dialog:modal')].at(-1) ?? document;
		if (this.#field?.isConnected && scope.contains(this.#field)) return this.#field;
		return [...scope.querySelectorAll(TEXT_FIELDS)]
			.filter(isTextField)
			.find((field) => field.checkVisibility() && isInSight(field));
	}

	/** Every key goes through here, so the field has the text cursor. */
	#use(type: (field: TextField) => void) {
		const field = this.field;
		if (!field) return;
		this.#field = field;
		if (document.activeElement !== field) field.focus({ preventScroll: true });
		type(field);
	}

	type(text: string) {
		this.#use((field) => insert(field, this.shift ? text.toUpperCase() : text));
		this.shift = false;
	}

	erase = () => this.#use(erase);
	mark = (mark: Mark) =>
		this.#use((field) => changeLast(field, (character) => withMark(character, mark)));

	enter = async () => {
		this.#use(enter);
		// The form may be a new one now
		await tick();
	};
}

function isInSight(field: TextField): boolean {
	const { top, bottom } = field.getBoundingClientRect();
	return bottom > 0 && top < innerHeight;
}
