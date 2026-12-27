import { expect, it } from 'vitest';
import { firstWords, problemWith } from './firstWord.ts';

it.each(['', 'やま', 'コーヒー', 'しゃしn', ...firstWords.map((word) => word.kana)])(
	'accepts "%s"',
	(text) => {
		expect(problemWith(text)).toBeUndefined();
	}
);

it.each(['山', '食べる', 'やま！'])('asks for kana when it gets %s', (text) => {
	expect(problemWith(text)).toBe('Kana only, please.');
});
