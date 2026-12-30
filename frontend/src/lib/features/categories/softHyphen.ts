const LONG = 10;
const ENDING = /(cation|tation|ment|nology)$/;

/** Lets a long name break at a good place, because four categories share the width of a phone. */
export const withSoftHyphen = (name: string) =>
	name.length < LONG ? name : name.replace(ENDING, '\u00AD$1');
