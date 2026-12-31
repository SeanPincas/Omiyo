import { expect, it } from 'vitest';
import type { Word } from '#lib/types/backend.ts';
import { isLong } from './wordText.ts';

it.each([
	['赤', 'あか', 'red', false],
	[null, 'りんご', 'apple', false],
	['自動販売機', 'じどうはんばいき', 'vending machine', true],
	[null, 'コンピューター', 'computer', true],
	['隙', 'すき', 'a gap, an opening', true]
])('%s %s, %s: long is %s', (kanji, hiragana, meaning, long) => {
	expect(isLong({ kanji, hiragana, katakana: null, meaning } as Word)).toBe(long);
});
