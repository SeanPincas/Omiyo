import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { finishKana, kanaToRomaji, lettersToKana, splitSounds, spellSounds } from './kana.ts';

const sharedList = new URL('../../../../backend/app/tests/data/romaji_words.json', import.meta.url);
const words = JSON.parse(readFileSync(sharedList, 'utf8')) as Record<string, string>;

describe('kanaToRomaji', () => {
	it.each(Object.entries(words))('writes %s as %s, like the backend', (kana, romaji) => {
		expect(kanaToRomaji(kana)).toBe(romaji);
	});

	it('leaves kanji alone', () => {
		expect(kanaToRomaji('食べる')).toBe('食beru');
	});
});

describe('splitSounds', () => {
	it.each([
		['しゃしん', ['しゃ sha', 'し shi', 'ん n']],
		['がっこう', ['が ga', 'っ k', 'こ ko', 'う u']],
		['コーヒー', ['コ ko', 'ー o', 'ヒ hi', 'ー i']],
		['っ', ['っ ']]
	])('splits %s', (kana, expected) => {
		expect(splitSounds(kana).map((sound) => `${sound.text} ${sound.romaji}`)).toEqual(expected);
	});
});

describe('typing with English letters', () => {
	it.each([
		['hash', 'はsh'],
		['hashi', 'はし'],
		['Hashi', 'はし'],
		['gakkou', 'がっこう'],
		['matchi', 'まっち'],
		['shashin', 'しゃしn'],
		['konnichiha', 'こんにちは'],
		["kon'ya", 'こんや'],
		['konya', 'こにゃ'],
		['ko-hi-', 'こーひー'],
		['はsi', 'はし'],
		['橋', '橋']
	])('turns %s into %s', (letters, kana) => {
		expect(lettersToKana(letters)).toBe(kana);
	});

	it('gives the same kana when typed one letter at a time', () => {
		for (const word of ['konnichiha', 'gakkou', 'shashin', 'sanpo', 'kippu', "kin'en"]) {
			let typed = '';
			for (const letter of word) typed = lettersToKana(typed + letter);
			expect(typed).toBe(lettersToKana(word));
		}
	});

	it.each([
		['しゃしn', 'しゃしん'],
		['しゃしんn', 'しゃしん'],
		[' はし ', 'はし']
	])('finishes %s as %s', (typed, kana) => {
		expect(finishKana(typed)).toBe(kana);
	});
});

it.each([
	['あか', 'a - ka'],
	['がっこう', 'ga - kko - u'],
	['きょう', 'kyo - u'],
	['コーヒー', 'ko - o - hi - i'],
	['ほん', 'ho - n'],
	['え', 'e']
])('spellSounds writes %s as %s', (kana, spelled) => {
	expect(spellSounds(kana)).toBe(spelled);
});
