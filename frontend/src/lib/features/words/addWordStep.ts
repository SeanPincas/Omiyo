/** What is still missing in the add-word form, in the order a new user fills it in */
export type AddWordStep = 'sound' | 'pick' | 'meaning' | 'category' | 'save';

export function nextStep(form: {
	sound: string;
	hasChoices: boolean;
	picked: boolean;
	meaning: string;
	category?: string;
}): AddWordStep {
	// Letters are still on their way to become kana, or the word is not known yet
	if (!form.sound || (!form.hasChoices && !form.meaning)) return 'sound';
	if (form.hasChoices && !form.picked) return 'pick';
	if (!form.meaning.trim()) return 'meaning';
	return form.category ? 'save' : 'category';
}
