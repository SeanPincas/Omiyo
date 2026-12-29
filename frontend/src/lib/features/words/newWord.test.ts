import { describe, expect, it } from 'vitest';
import { readNewWord } from './newWord.ts';

function read(fields: Record<string, string>) {
	const form = new FormData();
	for (const [name, value] of Object.entries(fields)) form.set(name, value);
	return readNewWord(form);
}

describe('readNewWord', () => {
	it('gives the backend every part', () => {
		expect(
			read({
				kana: 'はし',
				kanji: '橋',
				meaning: ' bridge ',
				category: '3',
				example: '橋をわたります。',
				exampleMeaning: 'I cross the bridge.'
			})
		).toEqual({
			word: {
				category_id: 3,
				kanji: '橋',
				hiragana: 'はし',
				katakana: null,
				romaji: 'hashi',
				meaning: 'bridge',
				notes: null,
				example_sentence: '橋をわたります。',
				example_meaning: 'I cross the bridge.'
			}
		});
	});

	it('keeps katakana as katakana', () => {
		const katakana = read({ kana: 'コーヒー', meaning: 'coffee', category: '1' });
		expect(katakana).toMatchObject({
			word: { hiragana: null, katakana: 'コーヒー', romaji: 'koohii' }
		});
	});

	it('finishes a last n', () => {
		expect(read({ kana: 'ほn', meaning: 'book', category: '1' })).toMatchObject({
			word: { hiragana: 'ほん' }
		});
	});

	it('says what is missing or wrong', () => {
		expect(read({})).toEqual({
			problems: {
				sound: 'Type how the word sounds.',
				meaning: 'Type what it means.',
				category: 'Choose a category.'
			}
		});
		const rest = { meaning: 'x', category: '1' };
		expect(read({ kana: 'けしゴム', ...rest })).toEqual({
			problems: { sound: 'Use only hiragana or only katakana.' }
		});
		expect(read({ kana: 'はsh', ...rest })).toEqual({
			problems: { sound: 'This is not a complete sound yet.' }
		});
	});

	it('needs a kanji when that is the chosen writing', () => {
		const fields = { kana: 'らむね', meaning: 'lemon soda', category: '1', writing: 'kanji' };
		expect(read({ ...fields, kanji: 'らむね' })).toHaveProperty('problems.kanji');
		expect(read({ ...fields, writing: 'hiragana' })).toHaveProperty('word.hiragana', 'らむね');
	});
});
