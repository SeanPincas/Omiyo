import { expect, it } from 'vitest';
import { inLines } from './inLines.ts';

it.each([
	['ねこ', ['ねこ']],
	['ひまわり', ['ひまわり']],
	['むらさき色', ['むらさ', 'き色']],
	['ちゃいろい', ['ちゃい', 'ろい']],
	['コンピューター', ['コンピュー', 'ター']],
	['ハムスター', ['ハムス', 'ター']]
])('%s', (written, lines) => expect(inLines(written, 4)).toEqual(lines));

it('uses two lines sooner on a narrow card', () => {
	expect(inLines('タクシー', 3)).toEqual(['タク', 'シー']);
	expect(inLines('ジュース', 3)).toEqual(['ジュー', 'ス']);
});
