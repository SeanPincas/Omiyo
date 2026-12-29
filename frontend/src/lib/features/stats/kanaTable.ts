// The 46 letters in the usual table, column by column. A space is an empty place.

const COLUMNS =
	'あいうえお かきくけこ さしすせそ たちつてと なにぬねの はひふへほ まみむめも や＿ゆ＿よ らりるれろ わ＿＿＿を ん＿＿＿＿';

export const hiraganaTable = [...COLUMNS.replaceAll(' ', '')].map((letter) =>
	letter === '＿' ? '' : letter
);

export const katakanaTable = hiraganaTable.map(
	(letter) => letter && String.fromCharCode(letter.charCodeAt(0) + 0x60)
);

export const LETTERS = hiraganaTable.filter(Boolean).length;
