// The tutorial on Home: choose a writing, see the first word, then save three words in the real form.
// Skipped words wait in the To learn list. It comes back on every visit to Home, unless they asked for a
// pause, until all three are in the journal. It does not matter whether they were saved here or from the
// To learn list. It also ends for someone with 100 words of their own. Then the account remembers that it is over. The browser remembers which writing was chosen, so a refresh goes on where it was.

import { savePreferences } from '#lib/features/settings/savePreferences.ts';
import { keepForLater } from '#lib/features/toLearn/keepForLater.ts';
import { dictionary } from '#lib/features/words/dictionaryFinder.ts';
import { isWriting, type Writing } from '#lib/features/words/writing.ts';
import type { Category, Progress, ToLearnPage, Word } from '#lib/types/backend.ts';
import { isTutorialPaused, pauseTutorial } from './tutorialPause.ts';
import {
	finderWith,
	needsNoTutorial,
	placeIn,
	tutorialWords,
	wordsForLater
} from './tutorialWords.ts';

const CHOSEN = 'omiyo-tutorial';

/** What the user has */
interface Journal {
	newest: Word[];
	toLearn?: ToLearnPage;
	categories: Category[];
	progress: Progress;
}

export class Tutorial {
	stage = $state<'off' | 'choosing' | 'first word' | 'saving'>('off');
	writing = $state<Writing>('hiragana');
	#journal: () => Journal;

	readonly words = $derived(tutorialWords[this.writing]);
	/** 0, 1 or 2, and 3 when all are saved */
	readonly place = $derived.by(() => placeIn(this.words, this.#journal().newest));
	readonly word = $derived(this.words[Math.min(this.place, this.words.length - 1)]);
	readonly finder = $derived(finderWith(this.word, dictionary));
	readonly guiding = $derived(this.stage === 'saving');

	constructor(journal: () => Journal) {
		this.#journal = journal;
	}

	/** Starts until it is `over`, goes on after a refresh, or starts because it was `asked` for. */
	begin({ over, asked }: { over: boolean; asked: boolean }) {
		const chosen = localStorage.getItem(CHOSEN);
		const { newest, progress } = this.#journal();
		if (asked) this.stage = 'choosing';
		else if (over) return;
		else if (needsNoTutorial(newest, progress.total_words)) void this.finish();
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

	/** Closed before the end. The words that are left go to the To learn list, and it comes back on the
	    next visit to Home, or after the pause. */
	async skip({ pause = false } = {}) {
		this.#close();
		if (pause) pauseTutorial();
		const { newest, toLearn, categories } = this.#journal();
		const known = [...newest, ...(toLearn?.items ?? [])];
		const words = wordsForLater(this.words, known, categories);
		if (words.length) await keepForLater(words);
	}

	/** All three words are saved. It does not start by itself again. */
	async finish() {
		this.#close();
		await savePreferences({ tutorial_done: true });
	}

	#close() {
		this.stage = 'off';
		localStorage.removeItem(CHOSEN);
	}
}
