/** The letters of its longest word, because a word is never broken over two rows. */
export const longestPart = (meaning: string) =>
	Math.max(...meaning.split(' ').map((part) => part.length));

/** How wide the kana and the sound are in one row, in kana. A letter of the sound is about 0.4. */
export const rowWidth = (kana: string, sound: string) => kana.length + sound.length * 0.4;

/** A wider row would need letters that are too small, so the sound goes under the kana. */
export const fitsOneRow = (width: number) => width <= 5.5;
