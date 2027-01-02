import { expect, test } from 'vitest';
import { glowOf, hiraganaChart, katakanaChart } from './kanaChart.ts';

test('a chart has all 46 letters in ten columns of five', () => {
	expect(hiraganaChart).toHaveLength(50);
	expect(new Set(hiraganaChart.filter(Boolean)).size).toBe(46);
	expect(hiraganaChart.slice(-5)).toEqual(['わ', '', 'を', '', 'ん']);
	expect(katakanaChart.slice(-5)).toEqual(['ワ', '', 'ヲ', '', 'ン']);
});

test('a letter glows more when it was right more often', () => {
	expect(glowOf('い', ['い'], ['ぬ'])).toBe('mastered');
	expect(glowOf('ぬ', ['い'], ['ぬ'])).toBe('started');
	expect(glowOf('ね', ['い'], ['ぬ'])).toBe('waiting');
});
