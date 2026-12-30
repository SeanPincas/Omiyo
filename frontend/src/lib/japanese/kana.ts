// Kana to romaji and back. The romaji must match the backend's romaji_service.py: both are
// tested with the same list, backend/app/tests/data/romaji_words.json.

const ROMAJI = new Map<string, string>();

// Pairs of kana and romaji. When two kana share a romaji, typing gives the first one.
const pairs = `
	あ a い i う u え e お o か ka き ki く ku け ke こ ko さ sa し shi す su せ se そ so
	た ta ち chi つ tsu て te と to な na に ni ぬ nu ね ne の no は ha ひ hi ふ fu へ he ほ ho
	ま ma み mi む mu め me も mo や ya ゆ yu よ yo ら ra り ri る ru れ re ろ ro わ wa を wo ん n
	が ga ぎ gi ぐ gu げ ge ご go ざ za じ ji ず zu ぜ ze ぞ zo だ da ぢ ji づ zu で de ど do
	ば ba び bi ぶ bu べ be ぼ bo ぱ pa ぴ pi ぷ pu ぺ pe ぽ po
	きゃ kya きゅ kyu きょ kyo しゃ sha しゅ shu しょ sho ちゃ cha ちゅ chu ちょ cho
	にゃ nya にゅ nyu にょ nyo ひゃ hya ひゅ hyu ひょ hyo みゃ mya みゅ myu みょ myo
	りゃ rya りゅ ryu りょ ryo ぎゃ gya ぎゅ gyu ぎょ gyo じゃ ja じゅ ju じょ jo
	びゃ bya びゅ byu びょ byo ぴゃ pya ぴゅ pyu ぴょ pyo ゔ vu う゛ vu
	ふぁ fa ふぃ fi ふぇ fe ふぉ fo ふゅ fyu てぃ ti でぃ di とぅ tu どぅ du てゅ tyu でゅ dyu
	しぇ she じぇ je ちぇ che いぇ ye うぃ wi うぇ we うぉ wo
	ゔぁ va ゔぃ vi ゔぇ ve ゔぉ vo ゔゅ vyu つぁ tsa つぃ tsi つぇ tse つぉ tso
	くぁ kwa くぃ kwi くぇ kwe くぉ kwo ぐぁ gwa ぁ a ぃ i ぅ u ぇ e ぉ o
`
	.trim()
	.split(/\s+/);

const KANA = new Map<string, string>();

for (let index = 0; index < pairs.length; index += 2) {
	const [kana, romaji] = [pairs[index], pairs[index + 1]];
	ROMAJI.set(kana, romaji);
	if (!KANA.has(romaji)) KANA.set(romaji, kana);
}

// Other spellings that Japanese keyboards accept
const otherSpellings = 'si し ti ち tu つ hu ふ zi じ di ぢ du づ sya しゃ syu しゅ syo しょ';
const spellings = otherSpellings.split(' ');
for (let index = 0; index < spellings.length; index += 2) {
	KANA.set(spellings[index], spellings[index + 1]);
}
KANA.set('-', 'ー');

/** One sound and the characters that make it: しゃ is one sound in two characters. */
export interface Sound {
	text: string;
	romaji: string;
}

export function toHiragana(text: string): string {
	return text.replace(/[ァ-ヶ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60));
}

export function toKatakana(text: string): string {
	return text.replace(/[ぁ-ゖ]/g, (kana) => String.fromCharCode(kana.charCodeAt(0) + 0x60));
}

function soundAt(text: string, start: number): Sound | undefined {
	for (const length of [2, 1]) {
		const part = text.slice(start, start + length);
		const romaji = part.length === length && ROMAJI.get(toHiragana(part));
		if (romaji) return { text: part, romaji };
	}
	return undefined;
}

/** Splits kana into sounds. Anything else, such as kanji, is kept as it is. */
export function splitSounds(text: string): Sound[] {
	const sounds: Sound[] = [];

	for (let index = 0; index < text.length;) {
		const character = text[index];
		const next = soundAt(text, index + 1)?.romaji ?? '';
		let sound = soundAt(text, index) ?? { text: character, romaji: character };

		if (character === 'っ' || character === 'ッ') {
			// Doubles the sound after it: がっこう is ga-k-ko-u.
			sound = { text: character, romaji: next.startsWith('ch') ? 't' : next.charAt(0) };
		} else if (character === 'ー') {
			// Repeats the vowel before it: コー is ko-o.
			const vowel = sounds.at(-1)?.romaji.match(/[aiueo](?=[^aiueo]*$)/)?.[0];
			sound = { text: character, romaji: vowel ?? '' };
		} else if (sound.romaji === 'n' && /^[aiueoy]/.test(next)) {
			// Keeps こんや (kon'ya) apart from こにゃ (konya).
			sound = { ...sound, romaji: "n'" };
		}

		sounds.push(sound);
		index += sound.text.length;
	}
	return sounds;
}

export function kanaToRomaji(text: string): string {
	return splitSounds(text.normalize('NFKC').trim())
		.map((sound) => sound.romaji)
		.join('');
}

/** The English sound with each kana apart: あか is "a - ka". A small っ stays with the sound it doubles. */
export function spellSounds(text: string): string {
	const parts: string[] = [];
	let doubled = '';

	for (const sound of splitSounds(text.normalize('NFKC').trim())) {
		if (/[っッ]/.test(sound.text)) {
			doubled = sound.romaji;
			continue;
		}
		if (sound.romaji) parts.push(doubled + sound.romaji.replace("'", ''));
		doubled = '';
	}
	return parts.join(' - ');
}

/**
 * Turns typed letters into hiragana as each sound is complete: "hash" is はsh, then はし.
 * A last n waits, because it may still become な or にゃ.
 */
export function lettersToKana(text: string): string {
	let kana = '';

	for (let index = 0; index < text.length;) {
		const rest = text.slice(index).toLowerCase();
		const length = [3, 2, 1].find((size) => size <= rest.length && KANA.has(rest.slice(0, size)));

		if (/^n'/.test(rest)) {
			kana += 'ん';
			index += 2;
		} else if (/^n[^aiueoy]/.test(rest)) {
			kana += 'ん';
			index += 1;
		} else if (length && rest !== 'n') {
			kana += KANA.get(rest.slice(0, length));
			index += length;
		} else if (/^(tch|([bcdfghjkmpqrstvwxyz])\2)/.test(rest)) {
			kana += 'っ';
			index += 1;
		} else {
			kana += text[index];
			index += 1;
		}
	}
	return kana;
}

/** Turns letters into kana up to the cursor, so typing in the middle of a word works too. */
export function typeKana(text: string, cursor = text.length): { text: string; cursor: number } {
	const before = lettersToKana(text.slice(0, cursor));
	return { text: before + text.slice(cursor), cursor: before.length };
}

/** Call when typing has stopped, so the waiting n becomes ん. */
export function finishKana(text: string): string {
	return lettersToKana(text).trim().replace(/ん?n$/i, 'ん');
}
