// The keys ゛ ゜ and 小 change the character before the text cursor. Pressing again changes it back.

export type Mark = 'voiced' | 'half voiced' | 'small';

const COMBINING = { voiced: '\u3099', 'half voiced': '\u309a' };
const LARGE = 'あいうえおつやゆよわアイウエオツヤユヨワ';
const SMALL = 'ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ';

/** か with ゛ is が, and つ with 小 is っ. A character that has no such form stays as it is. */
export function withMark(character: string, mark: Mark): string {
	if (mark === 'small') {
		if (LARGE.includes(character)) return SMALL[LARGE.indexOf(character)];
		return SMALL.includes(character) ? LARGE[SMALL.indexOf(character)] : character;
	}
	// Taken apart, が is か and the mark
	const [plain, has] = character.normalize('NFD');
	if (has === COMBINING[mark]) return plain;
	const marked = (plain + COMBINING[mark]).normalize('NFC');
	return marked.length === 1 ? marked : character;
}
