import { expect, test } from 'vitest';
import { isOver, rankOf } from './rules.ts';

/** "110" is right, right, wrong */
const answers = (text: string) => [...text].map((mark) => mark === '1');

test.each([
	['11111', 5, 'S'],
	['11011', 5, 'A'],
	['01011', 5, 'B'],
	['01010', 5, 'C'],
	['0100', 5, 'D'],
	['000', 5, 'E'],
	['11100' + '10', 7, 'C'],
	['11000', 7, 'D'],
	['1000', 7, 'E'],
	['1111111000', 10, 'C'],
	['1110' + '00', 10, 'D'],
	['11000', 10, 'E']
])('%s of %i turns is %s', (marks, turns, rank) => {
	expect(rankOf(answers(marks), turns)).toBe(rank);
});

test('a game is over after its turns, or at the third mistake', () => {
	expect(isOver(answers('1111'), 5)).toBe(false);
	expect(isOver(answers('11111'), 5)).toBe(true);
	expect(isOver(answers('0100'), 5)).toBe(true);
});
