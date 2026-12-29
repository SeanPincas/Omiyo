import { resolve } from '$app/paths';
import type { KnownWord, WordFinder } from './wordFinder.ts';

async function ask(question: Record<string, string>): Promise<KnownWord[]> {
	const response = await fetch(`${resolve('/(app)/dictionary')}?${new URLSearchParams(question)}`);
	if (!response.ok) throw new Error('The dictionary did not answer.');
	return (await response.json()) as KnownWord[];
}

/** JMdict, about 190,000 words. The backend keeps it. */
export const dictionary: WordFinder = {
	bySound: (sound) => ask({ sound }),
	byWriting: (writing) => ask({ writing })
};
