// A short message in the middle of the screen, such as "Changes saved". Toast.svelte shows it.

const TIME = { success: 2600, problem: 4800, normal: 2600, word: 3200 };

export interface ToastWord {
	written: string;
	/** How it sounds, in kana */
	kana: string;
	meaning: string;
}

interface Message {
	text: string;
	/** success: something new is kept. problem: it failed. normal: everything else. */
	kind: 'success' | 'problem' | 'normal';
	/** Shown large, and the page behind it turns to frosted glass */
	word?: ToastWord;
}

class ToastMessage {
	/** Stays after closing, so it does not empty while it fades */
	current = $state.raw<Message>();
	open = $state(false);
	#timer: ReturnType<typeof setTimeout> | undefined;

	show(text: string, kind: Message['kind'] = 'success') {
		this.#open({ text, kind }, TIME[kind]);
	}

	showWord(text: string, word: ToastWord) {
		this.#open({ text, kind: 'success', word }, TIME.word);
	}

	close() {
		clearTimeout(this.#timer);
		this.open = false;
	}

	#open(message: Message, time: number) {
		clearTimeout(this.#timer);
		this.current = message;
		this.open = true;
		this.#timer = setTimeout(() => (this.open = false), time);
	}
}

export const toast = new ToastMessage();
