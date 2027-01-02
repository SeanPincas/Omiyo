/** These belong to the letter before them, so a line never begins with one. */
const CLINGS = /[ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮーん]/;

/** A word of more than `most` letters in two lines, so its letters stay large */
export function inLines(written: string, most: number): string[] {
	if (written.length <= most) return [written];
	const middle = Math.ceil(written.length / 2);
	const at = [middle, middle - 1, middle + 1].find((place) => !CLINGS.test(written[place]));
	return at ? [written.slice(0, at), written.slice(at)] : [written];
}
