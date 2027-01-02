// What the Words page shows is in its address, so refresh, Back and a saved link all keep it.

export const sorts = [
	{ sort: 'newest', text: 'Newest' },
	{ sort: 'oldest', text: 'Oldest' },
	{ sort: 'alphabetical', text: 'A to Z' }
] as const;

/** Orders of the column titles. Each also goes backwards, from Z to A. */
const columnSorts = ['kanji', 'kana', 'sound', 'alphabetical'] as const;

export type ColumnSort = (typeof columnSorts)[number];
export type WordSort = (typeof sorts)[number]['sort'] | ColumnSort | `${ColumnSort}-backwards`;

const allSorts: WordSort[] = [
	'newest',
	'oldest',
	...columnSorts,
	...columnSorts.map((sort) => `${sort}-backwards` as const)
];

export interface WordQuery {
	search: string;
	/** Nothing means every category */
	category?: number;
	sort: WordSort;
	page: number;
}

/** A number above 0 that the database can hold, or nothing */
function countIn(text: string | null): number | undefined {
	const count = Number(text);
	return Number.isInteger(count) && count > 0 && count < 2 ** 31 ? count : undefined;
}

export function readQuery(parameters: URLSearchParams): WordQuery {
	const asked = parameters.get('sort');
	return {
		search: (parameters.get('search') ?? '').trim().slice(0, 100),
		category: countIn(parameters.get('category')),
		sort: allSorts.find((sort) => sort === asked) ?? 'newest',
		page: countIn(parameters.get('page')) ?? 1
	};
}

/** How many filters are not as they start. The search is always in sight, so it does not count. */
export const filtersUsed = ({ category, sort }: WordQuery) =>
	Number(category !== undefined) + Number(sort !== 'newest');

/** The end of the address after some changes. Anything but another page starts at page 1 again. */
export function queryAddress(query: WordQuery, changes: Partial<WordQuery>): string {
	const { search, category, sort, page } = { ...query, page: 1, ...changes };
	const parts: string[] = [];
	if (search) parts.push(`search=${encodeURIComponent(search)}`);
	if (category) parts.push(`category=${category}`);
	if (sort !== 'newest') parts.push(`sort=${sort}`);
	if (page > 1) parts.push(`page=${page}`);
	return parts.length ? `?${parts.join('&')}` : '';
}
