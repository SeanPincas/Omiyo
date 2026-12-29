// What stands on the keys of the on-screen keyboard.

import { toKatakana } from '#lib/japanese/kana.ts';

export const layouts = [
	{ layout: 'hiragana', name: 'Hiragana' },
	{ layout: 'katakana', name: 'Katakana' },
	{ layout: 'qwerty', name: 'QWERTY' }
] as const;

export type Layout = (typeof layouts)[number]['layout'];

/** The columns of the kana table, as children in Japan learn them. A space is an empty place. */
const columns = [
	'あいうえお',
	'かきくけこ',
	'さしすせそ',
	'たちつてと',
	'なにぬねの',
	'はひふへほ',
	'まみむめも',
	'や ゆ よ',
	'らりるれろ',
	'わ を ん'
];

export function kanaColumns(layout: Layout): string[][] {
	return columns.map((column) => [...(layout === 'katakana' ? toKatakana(column) : column)]);
}

export const letterRows = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((row) => [
	...row
]);

export const kanaSigns = ['、', '。', '？'];
export const letterSigns = ['@', '-', '.'];
