import type { Reading } from '#lib/japanese/practiceSquares.ts';

/** A word from the dictionary. */
export interface KnownWord {
	/** How it is usually written: 橋, 食べる or コーヒー. */
	written: string;
	kana: string;
	meaning: string;
	/** The sound of each part. Without it, the sound belongs to the whole word. */
	readings?: Reading[];
}

/** Where known words come from: sample words now, the dictionary later. */
export interface WordFinder {
	bySound(kana: string): Promise<KnownWord[]>;
	byWriting(written: string): Promise<KnownWord[]>;
}

export function hasKanji(text: string): boolean {
	return /\p{Script=Han}/u.test(text);
}
