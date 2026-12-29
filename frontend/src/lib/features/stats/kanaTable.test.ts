import { expect, it } from 'vitest';
import { hiraganaTable, katakanaTable, LETTERS } from './kanaTable.ts';

it('has 11 columns of 5 places and 46 letters', () => {
	expect(hiraganaTable).toHaveLength(55);
	expect(LETTERS).toBe(46);
	expect(katakanaTable.filter(Boolean).join('')).toBe(
		'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'
	);
});
