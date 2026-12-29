import { expect, it } from 'vitest';
import { hasKanji, runsOf } from './scripts.ts';

it.each([
	['雨', ['雨']],
	['食べる', ['食', '*べる']],
	['コーヒー', ['*コーヒー']],
	['今日は雨です。', ['今日', '*は', '雨', '*です', '。']],
	['', []]
])('splits %s into kanji and kana', (text, parts) => {
	expect(runsOf(text).map((run) => (run.kana ? '*' : '') + run.text)).toEqual(parts);
});

it('knows whether there is a kanji', () => {
	expect(hasKanji('食べる')).toBe(true);
	expect(hasKanji('コーヒー')).toBe(false);
});
