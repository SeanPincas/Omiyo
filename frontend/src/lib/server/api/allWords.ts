import type { Word, WordPage } from '#lib/types/backend.ts';
import type { Api } from './client.ts';

/** The most the backend gives at once */
const PAGE = 100;
/** Enough for a game. With more, the oldest are left out. */
const MOST_PAGES = 10;

/** Every saved word, the newest first */
export async function allWords(api: Api): Promise<Word[]> {
	const read = (page: number) => api.get<WordPage>('/entries', { page, page_size: PAGE });
	const first = await read(1);
	const pages = Math.min(Math.ceil(first.total / PAGE), MOST_PAGES);
	const rest = await Promise.all(
		Array.from({ length: Math.max(pages - 1, 0) }, (_, index) => read(index + 2))
	);
	return [first, ...rest].flatMap(({ items }) => items);
}
