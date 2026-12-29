import { expect, it } from 'vitest';
import { nextStep } from './addWordStep.ts';

const empty = { sound: '', hasChoices: false, picked: false, meaning: '' };

it('goes through the form from top to bottom', () => {
	expect(nextStep(empty)).toBe('sound');
	expect(nextStep({ ...empty, sound: 'ねk' })).toBe('sound');
	const typed = { ...empty, sound: 'ねこ', hasChoices: true };
	expect(nextStep(typed)).toBe('pick');
	expect(nextStep({ ...typed, picked: true })).toBe('meaning');
	expect(nextStep({ ...typed, picked: true, meaning: 'cat' })).toBe('category');
	expect(nextStep({ ...typed, picked: true, meaning: 'cat', category: '2' })).toBe('save');
});
