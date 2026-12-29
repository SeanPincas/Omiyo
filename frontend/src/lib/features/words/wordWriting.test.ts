import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sampleWords } from './sampleWords.ts';
import type { KnownWord } from './wordFinder.ts';
import { WordWriting } from './wordWriting.svelte.ts';

beforeEach(() => {
	vi.useFakeTimers();
});

afterEach(() => {
	vi.useRealTimers();
});

const pause = () => vi.advanceTimersByTimeAsync(200);

async function typed(kana: string) {
	const word = new WordWriting(sampleWords);
	word.typeKana(kana);
	await pause();
	return word;
}

const rows = (word: WordWriting) =>
	word.suggestions.map((row) => (row === 'no kanji' ? row : row.written));

describe('typing the sound', () => {
	it.each(['はし', 'hashi'])('offers the kanji for %s', async (kana) => {
		const word = await typed(kana);
		expect(word.kana).toBe('はし');
		expect(rows(word)).toEqual(['橋', '箸', '端', 'no kanji']);
		expect(word.open).toBe(true);
	});

	it('offers a katakana word without a kanji row', async () => {
		const word = await typed('koohii');
		expect(rows(word)).toEqual(['コーヒー']);
		word.pick(word.suggestions[0]);
		expect([word.kana, word.kanji, word.meaning]).toEqual(['コーヒー', '', 'coffee']);
	});

	it('waits for a complete sound', async () => {
		const word = await typed('はs');
		expect(word.suggestions).toEqual([]);
		expect(word.result).toBe('none yet');
	});

	it('says when it does not know the word', async () => {
		expect((await typed('みょん')).result).toBe('not found');
	});

	it('offers the word when the kanji lands in the sound box', async () => {
		const word = await typed('写真');
		expect(rows(word)).toEqual(['写真']);
		word.pick(word.suggestions[0]);
		expect([word.kana, word.kanji]).toEqual(['しゃしん', '写真']);
	});

	it('keeps the cursor in place when a letter is added in the middle', () => {
		const word = new WordWriting(sampleWords);
		expect(word.typeKana('はkaし', 3)).toEqual({ text: 'はかし', cursor: 2 });
	});
});

describe('picking', () => {
	it('fills in the kanji, its sound and the meaning', async () => {
		const word = await typed('shashin');
		word.pick(word.suggestions[0]);
		expect([word.kana, word.kanji, word.meaning]).toEqual(['しゃしん', '写真', 'photograph']);
		expect(word.readings.map((reading) => reading.kana)).toEqual(['しゃ', 'しん']);
		expect(word.open).toBe(false);
	});

	it('never replaces a meaning the user wrote', async () => {
		const word = await typed('はし');
		word.meaning = 'my own words';
		word.pick(word.suggestions[0]);
		expect(word.meaning).toBe('my own words');
	});

	it('changes the meaning when another kanji is picked', async () => {
		const word = await typed('はし');
		word.pick(word.suggestions[0]);
		word.pick(word.suggestions[1]);
		expect([word.kanji, word.meaning]).toEqual(['箸', 'chopsticks']);
		word.pick('no kanji');
		expect([word.kana, word.kanji, word.meaning]).toEqual(['はし', '', '']);
	});

	it('clears what it filled in when the sound changes', async () => {
		const word = await typed('はし');
		word.pick(word.suggestions[0]);
		word.typeKana('はしい');
		expect([word.kanji, word.meaning]).toEqual(['', '']);
	});
});

describe('typing the kanji', () => {
	it('fills in the sound and the meaning', async () => {
		const word = new WordWriting(sampleWords);
		word.typeKanji('食べる');
		await pause();
		expect([word.kana, word.meaning]).toEqual(['たべる', 'to eat']);
	});

	it('keeps a kanji we do not know when the sound is corrected', async () => {
		const word = await typed('ねこ');
		word.typeKanji('猫');
		await pause();
		word.typeKana('ねこ');
		expect(word.kanji).toBe('猫');
		expect(word.readings).toEqual([{ text: '猫', kana: 'ねこ' }]);
	});
});

describe('a slow or broken dictionary', () => {
	it('ignores an answer that comes too late', async () => {
		const answers: ((words: KnownWord[]) => void)[] = [];
		const slow = () => new Promise<KnownWord[]>((resolve) => answers.push(resolve));
		const word = new WordWriting({ bySound: slow, byWriting: slow });

		word.typeKana('はし');
		await pause();
		word.typeKana('あめ');
		await pause();
		answers[1]([{ written: '雨', kana: 'あめ', meaning: 'rain' }]);
		answers[0]([{ written: '橋', kana: 'はし', meaning: 'bridge' }]);
		await pause();
		expect(rows(word)).toEqual(['雨', 'no kanji']);
	});

	it('says so when it fails', async () => {
		const broken = () => Promise.reject(new Error('offline'));
		const word = new WordWriting({ bySound: broken, byWriting: broken });
		word.typeKana('はし');
		expect(word.looking).toBe(true);
		await pause();
		expect([word.result, word.looking]).toEqual(['failed', false]);
	});
});

describe('with a chosen writing', () => {
	async function typedIn(writing: 'hiragana' | 'katakana' | 'kanji', kana: string) {
		const word = new WordWriting(sampleWords, writing);
		word.typeKana(kana);
		await pause();
		return word;
	}

	it('offers every word in that writing', async () => {
		expect(rows(await typedIn('kanji', 'hashi'))).toEqual(['橋', '箸', '端']);
		expect(rows(await typedIn('hiragana', 'hashi'))).toEqual(['はし', 'はし', 'はし']);
		const katakana = await typedIn('katakana', 'hashi');
		expect([katakana.kana, rows(katakana)[0]]).toEqual(['ハシ', 'ハシ']);
	});

	it('saves only kana for a word in kana', async () => {
		const word = await typedIn('hiragana', 'hashi');
		word.pick(word.suggestions[1]);
		expect([word.kana, word.kanji, word.meaning]).toEqual(['はし', '', 'chopsticks']);
	});

	it('takes the picked word along to another writing', async () => {
		const word = await typedIn('kanji', 'hashi');
		word.pick(word.suggestions[1]);
		word.writeIn('katakana');
		await pause();
		expect([word.kana, word.kanji, word.meaning]).toEqual(['ハシ', '', 'chopsticks']);
		word.writeIn('kanji');
		await pause();
		expect([word.kana, word.kanji]).toEqual(['はし', '箸']);
	});

	it('forgets a kanji typed by hand when the sound changes', async () => {
		const word = await typedIn('kanji', 'ramune');
		word.typeKanji('檸檬');
		word.typeKana('しろ');
		expect(word.kanji).toBe('');
	});

	it('does not guess between two meanings of a waiting word', async () => {
		const word = new WordWriting(sampleWords);
		word.startWith({ kana: 'はし', written: 'はし' });
		await pause();
		expect([word.writing, word.meaning]).toEqual(['hiragana', '']);
	});
});
