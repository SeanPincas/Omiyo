import { expect, it } from 'vitest';
import { exampleSound } from './exampleSound.ts';

const words = [
	{ written: '橋', kana: 'はし' },
	{ written: '今日', kana: 'きょう' }
];

it('reads the kanji of known words, and the particles', () => {
	expect(exampleSound('橋をわたります。', words)).toEqual({
		kana: 'はしをわたります',
		romaji: 'hashi o watarimasu'
	});
	expect(exampleSound('今日は 橋です。', words)?.romaji).toBe('kyou wa hashi desu');
	expect(exampleSound('コーヒーをください。', words)?.romaji).toBe('koohii o kudasai');
});

it('says nothing when it is not sure', () => {
	expect(exampleSound('水をください。', words)).toBeUndefined();
	expect(exampleSound('これはほんです。', words)).toBeUndefined();
	expect(exampleSound('', words)).toBeUndefined();
	expect(exampleSound('I like it', words)).toBeUndefined();
});
