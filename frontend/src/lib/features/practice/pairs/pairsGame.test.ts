import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { PairsGame } from './pairsGame.svelte.ts';

const words = ['いぬ', 'ねこ', 'とり', 'うま'].map((written) => ({
	written,
	kana: written,
	sound: '',
	meaning: written
}));
const onend = vi.fn();
const start = () => new PairsGame({ cards: words, asked: [...words].reverse() }, onend);
const all = () => vi.advanceTimersByTimeAsync(10_000);

/** Turns over the meaning of a word, and taps a Japanese card for it */
async function answer(game: PairsGame, word: number, card: number) {
	game.turnOver(game.meanings.find((meaning) => meaning.word === words[word])!);
	void game.tap(game.japanese[card]);
	await all();
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
	vi.useRealTimers();
	onend.mockClear();
});

test('a Japanese card does nothing before a meaning is turned over', async () => {
	const game = start();
	void game.tap(game.japanese[0]);
	await all();
	expect(game.answers).toEqual([]);
});

test('only one meaning is turned over at a time', () => {
	const game = start();
	game.turnOver(game.meanings[0]);
	game.turnOver(game.meanings[1]);
	expect(game.turned).toBe(game.meanings[0]);
});

test('both cards of a right pair leave', async () => {
	const game = start();
	await answer(game, 1, 1);
	expect([...game.cues.values()]).toEqual(['gone', 'gone']);
	expect([...game.cues.keys()].map(({ word }) => word)).toEqual([words[1], words[1]]);
	expect(game.turned).toBeUndefined();
	expect(game.answers).toEqual([true]);
});

test('a wrong pair costs a life, shows no hint, and stays', async () => {
	const game = start();
	game.turnOver(game.meanings[0]);
	void game.tap(game.japanese[0]);
	expect([...game.cues]).toEqual([
		[game.japanese[0], 'wrong'],
		[game.meanings[0], 'wrong']
	]);
	await all();
	expect(game.cues.size).toBe(0);
	expect(game.turned).toBeUndefined();
	expect(game.lives).toBe(2);
	// The word that was asked is the one that counts
	expect(game.played).toEqual([{ word: words[3], right: false }]);
});

test('it ends after as many turns as there are pairs, also with a mistake', async () => {
	const game = start();
	await answer(game, 0, 1);
	for (const word of [0, 1, 2]) await answer(game, word, word);
	expect(game.answers).toEqual([false, true, true, true]);
	expect(onend).toHaveBeenCalledTimes(1);
});
