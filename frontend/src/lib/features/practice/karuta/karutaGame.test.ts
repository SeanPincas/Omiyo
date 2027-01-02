import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { TIMES } from '../play/turnGame.svelte.ts';
import { KarutaGame } from './karutaGame.svelte.ts';

const cards = ['いぬ', 'ねこ', 'とり', 'うま'].map((written) => ({
	written,
	kana: written,
	sound: '',
	meaning: written
}));
const onend = vi.fn();
const start = (turns: number) => new KarutaGame({ cards, asked: cards.slice(0, turns) }, onend);
const all = () => vi.advanceTimersByTimeAsync(10_000);

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
	vi.useRealTimers();
	onend.mockClear();
});

test('the right card floats up, goes back and is gone, and then the next is asked', async () => {
	const game = start(2);
	void game.tap(cards[0]);
	expect(game.cues.get(cards[0])).toBe('up');
	void game.tap(cards[1]); // Too early: it does not count
	await vi.advanceTimersByTimeAsync(TIMES.up);
	expect(game.cues.get(cards[0])).toBe('back');
	await all();
	expect(game.cues.get(cards[0])).toBe('gone');
	expect(game.word).toBe(cards[1]);
	expect(game.answers).toEqual([true]);
	expect(onend).not.toHaveBeenCalled();
});

test('a wrong card costs a life and points out the right one', async () => {
	const game = start(4);
	void game.tap(cards[2]);
	expect([game.cues.get(cards[2]), game.cues.get(cards[0])]).toEqual(['wrong', 'shown']);
	expect(game.lives).toBe(2);
	await all();
	expect(game.cues.size).toBe(0);
	expect(game.word).toBe(cards[1]);
});

test('the third mistake ends the game', async () => {
	const game = start(4);
	for (let time = 0; time < 3; time += 1) {
		void game.tap(cards[3]);
		await all();
	}
	expect(game.played.map(({ right }) => right)).toEqual([false, false, false]);
	expect(onend).toHaveBeenCalledTimes(1);
});

test('nothing goes on after it was stopped', async () => {
	const game = start(1);
	void game.tap(cards[0]);
	game.stop();
	await all();
	expect(onend).not.toHaveBeenCalled();
});
