import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { OddGame } from './oddGame.svelte.ts';

const word = (written: string) => ({ written, kana: written, sound: '', meaning: written });
const turn = (odd: string) => {
	const words = ['いぬ', 'ねこ', 'とり', odd].map(word);
	return { words, odd: words[3], category: 'Animals' };
};
const onend = vi.fn();
const start = () => new OddGame(['あめ', 'ゆき', 'ほし', 'つき'].map(turn), onend);
const all = () => vi.advanceTimersByTimeAsync(10_000);

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
	vi.useRealTimers();
	onend.mockClear();
});

test('the odd one shines, and the next four come', async () => {
	const game = start();
	const { odd } = game.lanterns;
	void game.tap(odd);
	expect([...game.cues]).toEqual([[odd, 'up']]);
	// A second tap while the cue plays does not count
	void game.tap(game.lanterns.words[0]);
	await all();
	expect(game.answers).toEqual([true]);
	// The four new ones hang there without a cue
	expect(game.lanterns.words.some((word) => game.cues.has(word))).toBe(false);
	expect(game.lanterns.odd.written).toBe('ゆき');
});

test('a mistake costs a life and shows the odd one', async () => {
	const game = start();
	const { words, odd } = game.lanterns;
	void game.tap(words[0]);
	expect([...game.cues]).toEqual([
		[words[0], 'wrong'],
		[odd, 'shown']
	]);
	await all();
	expect(game.lives).toBe(2);
	expect(game.played).toEqual([{ word: odd, right: false }]);
});

test('the third mistake ends the game', async () => {
	const game = start();
	for (let time = 0; time < 3; time += 1) {
		void game.tap(game.lanterns.words[1]);
		await all();
	}
	expect(onend).toHaveBeenCalledTimes(1);
	expect(game.answers).toEqual([false, false, false]);
});
