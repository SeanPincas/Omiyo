// Japanese with its sounds underneath, such as いぬ over "i - nu".

import { splitSounds } from '#lib/japanese/kana.ts';

/** Some characters. `kana` is how they sound, when that is not how they are written. */
export type Part = { text: string; kana?: string };

/**
 * Characters that share one label. The label is empty under a full stop. `reading` is the kana of
 * a kanji, written above it.
 */
export type SoundColumn = { text: string; sound: string; reading?: string };

const hasKanji = (text: string) => /\p{Script=Han}/u.test(text);

const isSound = (romaji: string) => /[a-z]/.test(romaji);

/** Every kana gets its own sound. A kanji gets its kana and all of its sounds: 犬 is いぬ, "i - nu". */
export function soundColumns(word: Part[]): SoundColumn[] {
	return word.flatMap(({ text, kana }) => {
		if (kana)
			return {
				text,
				...(hasKanji(text) && { reading: kana }),
				sound: splitSounds(kana)
					.map((part) => part.romaji)
					.join(' - ')
			};
		return splitSounds(text).map((part) => ({
			text: part.text,
			sound: isSound(part.romaji) ? part.romaji : ''
		}));
	});
}

export const plainText = (words: Part[][]) =>
	words
		.flat()
		.map((part) => part.text)
		.join('');

/** Size of the Japanese compared with the sounds under it, and the space beside a sound */
const JAPANESE = 1 / 0.54;
const SPACE = 0.42;

/** Roughly how wide a sound is, in its own font size */
const widthOf = (sound: string) =>
	[...sound].reduce((total, letter) => total + (/[il' -]/.test(letter) ? 0.3 : 0.58), 0);

/**
 * How far to move the dash from the edge between two columns, so that it stands in the middle of
 * the two sounds: i is much thinner than nu.
 */
export function dashShift(before: SoundColumn, after: SoundColumn): number {
	const free = ({ text, sound }: SoundColumn) =>
		Math.max(SPACE, (text.length * JAPANESE - widthOf(sound)) / 2);
	return (free(after) - free(before)) / 2;
}
