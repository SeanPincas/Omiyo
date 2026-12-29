// The word from the landing page waits in the browser until the person has signed in. Then the add-word
// form on Home picks it up.

const WAITING = 'first-word';

export interface WaitingWord {
	kana: string;
	/** As they chose it: the kanji, or the same as the kana */
	written: string;
}

export const leaveWord = (word: WaitingWord) =>
	sessionStorage.setItem(WAITING, JSON.stringify(word));

export const isWordWaiting = () => sessionStorage.getItem(WAITING) !== null;

/** Gives the word once. */
export function takeWord(): WaitingWord | undefined {
	const text = sessionStorage.getItem(WAITING);
	sessionStorage.removeItem(WAITING);
	if (!text) return undefined;
	try {
		const { kana, written } = JSON.parse(text) as Partial<WaitingWord>;
		if (typeof kana === 'string' && typeof written === 'string') return { kana, written };
	} catch {
		// An older or broken note. Then there is no word.
	}
	return undefined;
}
