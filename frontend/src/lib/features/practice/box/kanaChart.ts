// The letters of a kana chart, column by column. わ, を and ん share the last column, so there are ten.

import { hiraganaTable, katakanaTable } from '#lib/features/stats/kanaTable.ts';

/** The first nine columns, and わ を ん below each other. An empty text is an empty place. */
const inTenColumns = (table: string[]) => {
	const letters = table.filter(Boolean);
	const [wa, wo, n] = letters.slice(-3);
	return [...table.slice(0, 45), wa, '', wo, '', n];
};

export const hiraganaChart = inTenColumns(hiraganaTable);
export const katakanaChart = inTenColumns(katakanaTable);

export type Glow = 'mastered' | 'started' | 'waiting';

export function glowOf(letter: string, mastered: string[], started: string[]): Glow {
	if (mastered.includes(letter)) return 'mastered';
	return started.includes(letter) ? 'started' : 'waiting';
}
