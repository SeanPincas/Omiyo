// Which four words hang together in Odd one out: three of one category, and one that is clearly of another.

import { addedWords } from '../play/addedWords.ts';
import { addedFor, savedFor, shuffle, type GameWord, type Source } from '../play/dealWords.ts';

export interface Lanterns {
	/** All four, mixed */
	words: GameWord[];
	/** The one that does not belong */
	odd: GameWord;
	/** What the other three share */
	category: string;
}

/** For each category that three words can share, the ones that are too close to it. A word of those could belong
 *  too: a fish is an animal and food. Categories like Daily Life are missing, because nobody could guess them. */
const shared: Record<string, string[]> = {
	Animals: ['Food', 'Nature', 'Environment'],
	Colors: ['Food', 'Culture'],
	Nature: ['Animals', 'Food', 'Drinks', 'Home', 'Travel', 'Daily Life', 'Environment', 'Science'],
	Food: ['Drinks', 'Animals', 'Nature', 'Colors', 'Culture'],
	Drinks: ['Food', 'Nature', 'Culture'],
	Family: ['School', 'Work', 'Daily Life'],
	Home: ['School', 'Work', 'Daily Life', 'Nature', 'Travel', 'Technology'],
	School: ['Home', 'Work', 'Family', 'Daily Life', 'Technology', 'Science', 'Culture'],
	Transportation: ['Travel', 'Daily Life', 'Technology']
};
const sharedNames = Object.keys(shared);
const known = new Set([...sharedNames, ...Object.values(shared).flat()]);

/** The categories of a word: the one it was saved in, and the one it has in Omiyo's own list.
 *  A category that the player made says nothing about what else would fit in it. */
function kindsOf(word: GameWord): string[] {
	const meaning = word.meaning.trim().toLowerCase();
	const listed = addedWords.filter(
		(added) => added.meaning === meaning || (added.kanji && added.kanji === word.written)
	);
	const names = [word.category, ...listed.map(({ category }) => category)];
	return names.filter((name) => name !== undefined && known.has(name)) as string[];
}

export function dealLanterns(source: Source, turns: number, random = Math.random): Lanterns[] {
	const words = [...shuffle(savedFor(source), random), ...shuffle(addedFor(source), random)].map(
		(word) => ({ word, kinds: kindsOf(word), seen: 0 })
	);
	const timesShared = new Map(sharedNames.map((name) => [name, 0]));
	const dealt: Lanterns[] = [];

	/** Three words of a category, the ones that were seen the least first */
	const threeOf = (category: string, odd: GameWord) => {
		const meanings = new Set([odd.meaning.toLowerCase()]);
		return words
			.filter(({ word, kinds }) => word !== odd && kinds.includes(category))
			.sort((one, other) => one.seen - other.seen)
			.filter(({ word }) => {
				const meaning = word.meaning.toLowerCase();
				return !meanings.has(meaning) && meanings.add(meaning);
			})
			.slice(0, 3);
	};

	// The odd one is what is asked, so saved words come first and none is asked twice
	for (const item of words) {
		if (dealt.length === turns) break;
		const { word: odd, kinds } = item;
		if (!kinds.length) continue;
		const [choice] = shuffle(sharedNames, random)
			.filter((name) => !kinds.some((kind) => kind === name || shared[name].includes(kind)))
			.map((category) => ({ category, others: threeOf(category, odd) }))
			.filter(({ others }) => others.length === 3)
			.sort((one, other) => timesShared.get(one.category)! - timesShared.get(other.category)!);
		if (!choice) continue;

		const { category, others } = choice;
		timesShared.set(category, timesShared.get(category)! + 1);
		for (const shown of [item, ...others]) shown.seen += 1;
		// A word can hang there again in another turn, and then it is a lantern of its own
		const lanterns = [item, ...others].map(({ word }) => ({ ...word }));
		dealt.push({
			words: shuffle(lanterns, random),
			odd: lanterns[0],
			category
		});
	}
	return shuffle(dealt, random);
}
