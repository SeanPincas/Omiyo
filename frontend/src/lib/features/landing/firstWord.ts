// The word box on the lake: kana in, romaji under the squares.

import { finishKana, kanaToRomaji } from '#lib/japanese/kana.ts';

/** The name under which the typed word waits in the browser until the person has signed in. */
export const FIRST_WORD = 'first-word';

export const firstWords = [
	{ kana: 'やま', meaning: 'mountain' },
	{ kana: 'ねこ', meaning: 'cat' },
	{ kana: 'ありがとう', meaning: 'thank you' },
	{ kana: 'コーヒー', meaning: 'coffee' }
];

/** A message when the text cannot be read as kana, such as when it has kanji. */
export function problemWith(text: string): string | undefined {
	const romaji = kanaToRomaji(finishKana(text));
	return /^[a-z' -]*$/i.test(romaji) ? undefined : 'Kana only, please.';
}
