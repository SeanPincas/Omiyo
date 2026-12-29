// The word box on the lake: kana in, and out comes the word in the writing the visitor chose, with its
// English sound. What happens while typing is in wordBox.svelte.ts.

import { finishKana, kanaToRomaji } from '#lib/japanese/kana.ts';
import { hasKanji } from '#lib/japanese/scripts.ts';
import { allKnownWords } from '#lib/features/words/sampleWords.ts';
import type { Writing } from '#lib/features/words/writing.ts';

/** A word as it is written, and in the kana that are typed for it */
export interface FirstWord {
	written: string;
	kana: string;
	/** Not known for a word the visitor typed */
	meaning?: string;
}

const word = (written: string, meaning: string, kana = written): FirstWord => ({
	written,
	kana,
	meaning
});

export const samples: Record<Writing, FirstWord[]> = {
	hiragana: [
		word('やま', 'mountain'),
		word('ねこ', 'cat'),
		word('ありがとう', 'thank you'),
		word('さくら', 'cherry blossom')
	],
	katakana: [
		word('コーヒー', 'coffee'),
		word('パン', 'bread'),
		word('アニメ', 'anime'),
		word('バス', 'bus')
	],
	kanji: [
		word('山', 'mountain', 'やま'),
		word('猫', 'cat', 'ねこ'),
		word('水', 'water', 'みず'),
		word('花', 'flower', 'はな')
	]
};

/** Without a letter that still waits for the rest of its kana */
const typedKana = (typed: string) => typed.trim().replace(/[a-z']+$/i, '');

/** More would push the sample words away */
const MOST_KANJI = 3;

/**
 * The visitor's own word, to offer beside the samples. Kana give one, and a sound can have several
 * kanji: はし is 橋 or 箸. Nothing when it cannot be read, or when no kanji is known for it.
 */
export function ownWords(typed: string, writing: Writing): FirstWord[] {
	const kana = typedKana(typed);
	if (!kana || problemWith(typed)) return [];
	if (writing !== 'kanji') return [{ written: kana, kana }];
	const sound = kanaToRomaji(finishKana(typed));
	return allKnownWords
		.filter(({ written, kana }) => hasKanji(written) && kanaToRomaji(kana) === sound)
		.slice(0, MOST_KANJI);
}

const LONGEST = 8;

/** What the button shows. A long word is cut. */
export function shortened({ written, kana }: FirstWord): { text: string; sound: string } {
	if (written.length <= LONGEST) return { text: written, sound: kanaToRomaji(kana) };
	const start = written.slice(0, LONGEST - 1);
	return { text: `${start}…`, sound: `${kanaToRomaji(start)}…` };
}

/** A message when the text cannot be read as kana, such as when it has kanji. */
export function problemWith(text: string): string | undefined {
	const romaji = kanaToRomaji(finishKana(text));
	return /^[a-z' -]*$/i.test(romaji) ? undefined : 'Kana only, please.';
}
