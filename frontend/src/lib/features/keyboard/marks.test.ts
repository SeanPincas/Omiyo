import { expect, it } from 'vitest';
import { withMark, type Mark } from './marks.ts';

it.each<[string, Mark, string]>([
	['か', 'voiced', 'が'],
	['が', 'voiced', 'か'],
	['は', 'half voiced', 'ぱ'],
	['ば', 'half voiced', 'ぱ'],
	['ぱ', 'voiced', 'ば'],
	['ト', 'voiced', 'ド'],
	['つ', 'small', 'っ'],
	['っ', 'small', 'つ'],
	['ヤ', 'small', 'ャ'],
	['な', 'voiced', 'な'],
	['か', 'half voiced', 'か'],
	['ん', 'small', 'ん'],
	['a', 'voiced', 'a']
])('changes %s with "%s" into %s', (character, mark, wanted) => {
	expect(withMark(character, mark)).toBe(wanted);
});
