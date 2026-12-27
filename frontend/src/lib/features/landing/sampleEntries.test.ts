import { expect, it } from 'vitest';
import { searchEntries } from './sampleEntries.ts';

it.each(['犬', 'いぬ', 'inu', 'Dog '])('finds 犬 with "%s"', (search) => {
	expect(searchEntries(search).map((entry) => entry.kanji)).toEqual(['犬']);
});

it('shows everything for an empty search, and nothing for an unknown word', () => {
	expect(searchEntries('')).toHaveLength(6);
	expect(searchEntries('zzz')).toEqual([]);
});
