// How an example sentence sounds. Without a dictionary we only know the kanji of words we know, so
// a sentence with anything unclear gets no sound at all. A wrong one would be worse.

import { kanaToRomaji } from '#lib/japanese/kana.ts';
import { hasKanji } from './wordFinder.ts';

/** These little words are not spoken the way they are written. */
const PARTICLES: Record<string, string> = { は: 'wa', を: 'o', へ: 'e' };

export interface ExampleSound {
	kana: string;
	romaji: string;
}

/** `words` are written forms with their kana, such as 橋 and はし. */
export function exampleSound(
	sentence: string,
	words: { written: string; kana: string }[]
): ExampleSound | undefined {
	const known = words
		.filter(({ written, kana }) => hasKanji(written) && kana)
		.sort((a, b) => b.written.length - a.written.length);
	let rest = sentence.replace(/[\s。、！？!?.,]/g, '');
	if (!rest) return undefined;

	let kana = '';
	const sounds: string[] = [];
	while (rest) {
		const word = known.find(({ written }) => rest.startsWith(written));
		if (word) {
			rest = rest.slice(word.written.length);
			kana += word.kana;
			sounds.push(kanaToRomaji(word.kana));
			// Right after a word, these can only be particles
			if (rest && rest[0] in PARTICLES) {
				kana += rest[0];
				sounds.push(PARTICLES[rest[0]]);
				rest = rest.slice(1);
			}
			continue;
		}
		// を is always a particle. は and へ could also be part of a word.
		const plain = /^[ぁ-ゖァ-ヺー]+?(?=を|$|[^ぁ-ゖァ-ヺー])/.exec(rest)?.[0];
		if (rest[0] === 'を') sounds.push('o');
		else if (!plain || /[はへ]/.test(plain)) return undefined;
		else sounds.push(kanaToRomaji(plain));
		const read = rest[0] === 'を' ? 'を' : plain!;
		kana += read;
		rest = rest.slice(read.length);
	}
	return { kana, romaji: sounds.join(' ') };
}
