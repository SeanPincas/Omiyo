// The four memory games and the three quiet practices. The rules: context/GAMES_DESIGN.md

import type { Component } from 'svelte';
import type { PracticeStats } from '#lib/types/backend.ts';
import Drawing from './drawings/Drawing.svelte';
import Karuta from './drawings/Karuta.svelte';
import Odd from './drawings/Odd.svelte';
import Omikuji from './drawings/Omikuji.svelte';
import Pairs from './drawings/Pairs.svelte';
import Scramble from './drawings/Scramble.svelte';
import Shiritori from './drawings/Shiritori.svelte';

export type GameId = PracticeStats['best'][number]['game'];
export type QuietId = 'omikuji' | 'scramble' | 'drawing';

export interface Practice {
	id: GameId | QuietId;
	name: string;
	/** How it is played, in one short line */
	rule: string;
	/** The gold drawing on its lid */
	drawing: Component;
}

export const memoryGames: (Practice & { id: GameId })[] = [
	{ id: 'karuta', name: 'Karuta', rule: 'See a meaning, tap its card.', drawing: Karuta },
	{ id: 'shiritori', name: 'Shiritori', rule: 'Answer with the last kana.', drawing: Shiritori },
	{ id: 'pairs', name: 'Matching pairs', rule: 'Join each word to its meaning.', drawing: Pairs },
	{ id: 'odd', name: 'Odd one out', rule: 'Find the word that does not belong.', drawing: Odd }
];

export const quietPractices: (Practice & { id: QuietId })[] = [
	{ id: 'omikuji', name: 'Omikuji', rule: 'Let the wind pick a word.', drawing: Omikuji },
	{ id: 'scramble', name: 'Kana scramble', rule: 'Tap the kana in order.', drawing: Scramble },
	{ id: 'drawing', name: 'Kanji drawing', rule: 'Just draw. No score.', drawing: Drawing }
];

export const gameName = (id: GameId) => memoryGames.find((game) => game.id === id)!.name;
