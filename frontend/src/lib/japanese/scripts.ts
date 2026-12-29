/** A part of a text that is all kana, or has none */
export interface Run {
	text: string;
	kana: boolean;
}

/** Hiragana, katakana and the long mark ー */
const KANA = /([\u3041-\u309f\u30a1-\u30fa\u30fc-\u30ff]+)/;

const KANJI = /\p{Script=Han}/u;

export const hasKanji = (text: string) => KANJI.test(text);

/** Splits a text where kana and other characters meet: 食べる is 食 and べる. */
export function runsOf(text: string): Run[] {
	return text
		.split(KANA)
		.map((part, index) => ({ text: part, kana: index % 2 === 1 }))
		.filter(({ text }) => text);
}
