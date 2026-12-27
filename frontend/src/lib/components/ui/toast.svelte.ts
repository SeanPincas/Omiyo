// A short message in the middle of the screen, such as "Saved 橋". Toast.svelte shows it.

const TIME = { success: 1900, problem: 4200 };

export type ToastKind = keyof typeof TIME;

class ToastMessage {
	current = $state.raw<{ text: string; kind: ToastKind }>();
	#timer: ReturnType<typeof setTimeout> | undefined;

	show(text: string, kind: ToastKind = 'success') {
		clearTimeout(this.#timer);
		this.current = { text, kind };
		this.#timer = setTimeout(() => (this.current = undefined), TIME[kind]);
	}
}

export const toast = new ToastMessage();
