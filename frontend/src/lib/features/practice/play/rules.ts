// The rules that all memory games share. The backend has the same ones in practice_rules.py.

import type { Rank } from '../ranks.ts';

export const LIVES = 3;

export const intensities = {
	calm: { name: 'Calm', turns: 5 },
	steady: { name: 'Steady', turns: 7 },
	intense: { name: 'Intense', turns: 10 }
} as const;

export type Intensity = keyof typeof intensities;

export const isIntensity = (text: unknown): text is Intensity =>
	typeof text === 'string' && text in intensities;

const lost = (answers: boolean[]) => answers.filter((right) => !right).length;

export const livesLeft = (answers: boolean[]) => Math.max(LIVES - lost(answers), 0);

/** After the last turn, or as soon as the third life is lost */
export const isOver = (answers: boolean[], turns: number) =>
	answers.length === turns || livesLeft(answers) === 0;

/** A win counts the lost lives: S, A or B. A lost game counts the right turns: C, D or E. */
export function rankOf(answers: boolean[], turns: number): Rank {
	const lives = livesLeft(answers);
	if (lives) return (['S', 'A', 'B'] as const)[LIVES - lives];
	const most = turns - LIVES;
	const right = answers.length - lost(answers);
	if (right * 3 >= most * 2) return 'C';
	return right * 3 >= most ? 'D' : 'E';
}
