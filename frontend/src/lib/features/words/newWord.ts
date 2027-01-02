// Turns the add-word form into what the backend expects.

import { finishKana, kanaToRomaji, toHiragana } from '#lib/japanese/kana.ts';
import { hasKanji } from '#lib/japanese/scripts.ts';
import type { NewWord } from '#lib/types/backend.ts';

export type WordProblems = Partial<Record<'sound' | 'kanji' | 'meaning' | 'category', string>>;

const onlyKatakana = (kana: string) => /^[ァ-ヺー・]+$/.test(kana);
const onlyHiragana = (kana: string) => /^[ぁ-ゖー]+$/.test(kana);

/** Where the backend keeps a sound: in hiragana or in katakana */
export const soundIn = (kana: string) => ({
	hiragana: onlyKatakana(kana) ? null : kana,
	katakana: onlyKatakana(kana) ? kana : null
});

/** A field of a form, without spaces around it. */
export function textIn(form: FormData, name: string): string {
	const value = form.get(name);
	return typeof value === 'string' ? value.trim() : '';
}

/** Gives the word, or what still has to be fixed. */
export function readNewWord(form: FormData): { word: NewWord } | { problems: WordProblems } {
	const read = (name: string) => textIn(form, name);
	const kana = finishKana(read('kana'));
	const meaning = read('meaning');
	const category = Number(read('category'));

	const problems: WordProblems = {};
	if (!kana) problems.sound = 'Type how the word sounds.';
	else if (!onlyHiragana(kana) && !onlyKatakana(kana)) {
		problems.sound = /^[ぁ-ヺー]+$/.test(kana)
			? 'Use only hiragana or only katakana.'
			: 'This is not a complete sound yet.';
	}
	if (kana && read('writing') === 'kanji' && !hasKanji(read('kanji'))) {
		problems.kanji = 'Pick or type the kanji, or choose Hiragana.';
	}
	if (!meaning) problems.meaning = 'Type what it means.';
	if (!category) problems.category = 'Choose a category.';
	if (Object.keys(problems).length) return { problems };

	return {
		word: {
			category_id: category,
			kanji: read('kanji') || null,
			...soundIn(kana),
			romaji: kanaToRomaji(toHiragana(kana)),
			meaning,
			notes: read('notes') || null,
			example_sentence: read('example') || null,
			example_meaning: read('exampleMeaning') || null
		}
	};
}
