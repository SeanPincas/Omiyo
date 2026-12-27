import { describe, expect, it } from 'vitest';
import type { Word } from '#lib/types/backend.ts';
import { questionFor } from './practiceQuestion.ts';

const wordsWith = (...meanings: string[]) =>
	meanings.map((meaning, index) => ({ id: index + 1, meaning }) as Word);
const words = wordsWith('dog', 'cat', 'rain', 'sea', 'Dog');

describe('questionFor', () => {
	it('offers the right meaning and two others', () => {
		for (let turn = 0; turn < 10; turn++) {
			const { word, choices } = questionFor(words, '2026-12-27', turn)!;
			expect(choices).toContain(word.meaning);
			expect(new Set(choices.map((choice) => choice.toLowerCase())).size).toBe(3);
		}
	});

	it('asks every word before one comes back', () => {
		const asked = words.map((_, turn) => questionFor(words, '2026-12-27', turn)!.word.id);
		expect(new Set(asked).size).toBe(words.length);
	});

	it('is the same for the same day and turn', () => {
		expect(questionFor(words, '2026-12-27', 3)).toEqual(questionFor(words, '2026-12-27', 3));
	});

	it('needs three different meanings', () => {
		expect(questionFor([], '2026-12-27', 0)).toBeUndefined();
		expect(questionFor(wordsWith('dog', 'cat', 'Cat'), '2026-12-27', 0)).toBeUndefined();
	});
});
