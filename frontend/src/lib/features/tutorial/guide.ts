import type { AddWordStep } from '#lib/features/words/addWordStep.ts';
import type { TutorialWord } from './tutorialWords.ts';

/** What the note beside the form says. It helps less with every word. */
export function guide(place: number, step: AddWordStep, word: TutorialWord): string {
	if (place === 0) {
		return {
			sound: `Type “${word.romaji}” here.`,
			pick: `Pick ${word.written}.`,
			meaning: 'Type what it means.',
			category: `Choose a category, like ${word.category}.`,
			save: 'Now press Save word.'
		}[step];
	}
	if (place === 1) {
		return {
			sound: 'Type how it sounds.',
			pick: 'Pick it.',
			meaning: 'Type what it means.',
			category: `Choose a category, like ${word.category}.`,
			save: 'Save it.'
		}[step];
	}
	return 'You know how. This one is yours.';
}
