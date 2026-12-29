// The tutorial on Home: choose a writing, see the first word, then save three words in the real form.
// The account remembers that all three are saved. Until then it comes back on every visit to Home, unless
// they asked for a pause. The browser remembers which writing was chosen, so a refresh goes on where it was.

import { savePreferences } from '#lib/features/settings/savePreferences.ts';
import { dictionary } from '#lib/features/words/dictionaryFinder.ts';
import { isWriting, type Writing } from '#lib/features/words/writing.ts';
import type { Word } from '#lib/types/backend.ts';
import { isTutorialPaused, pauseTutorial } from './tutorialPause.ts';
import { finderWith, placeIn, tutorialWords } from './tutorialWords.ts';

const CHOSEN = 'omiyo-tutorial';

export class Tutorial {
	stage = $state<'off' | 'choosing' | 'first word' | 'saving'>('off');
	writing = $state<Writing>('hiragana');
	#saved: () => Word[];

	readonly words = $derived(tutorialWords[this.writing]);
	/** 0, 1 or 2, and 3 when all are saved */
	readonly place = $derived.by(() => placeIn(this.words, this.#saved()));
	readonly word = $derived(this.words[Math.min(this.place, this.words.length - 1)]);
	readonly finder = $derived(finderWith(this.word, dictionary));
	readonly guiding = $derived(this.stage === 'saving');

	/** `saved` are the user's words */
	constructor(saved: () => Word[]) {
		this.#saved = saved;
	}

	/** Starts until it is `over`, goes on after a refresh, or starts because it was `asked` for. */
	begin({ over, asked }: { over: boolean; asked: boolean }) {
		const chosen = localStorage.getItem(CHOSEN);
		if (asked) this.stage = 'choosing';
		else if (over) return;
		else if (isWriting(chosen)) {
			this.writing = chosen;
			this.stage = 'saving';
		} else if (!isTutorialPaused()) this.stage = 'choosing';
	}

	choose(writing: Writing) {
		this.writing = writing;
		localStorage.setItem(CHOSEN, writing);
		this.stage = 'first word';
	}

	start() {
		this.stage = 'saving';
	}

	/** Closed before the end. It comes back on the next visit to Home, or after the pause. */
	close({ pause = false } = {}) {
		this.stage = 'off';
		localStorage.removeItem(CHOSEN);
		if (pause) pauseTutorial();
	}

	/** All three words are saved. It does not start by itself again. */
	async finish() {
		this.close();
		await savePreferences({ tutorial_done: true });
	}
}
