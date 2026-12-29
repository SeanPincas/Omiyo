import { fail, redirect } from '@sveltejs/kit';
import { readNewWord, textIn } from '#lib/features/words/newWord.ts';
import { queryAddress, readQuery } from '#lib/features/words/wordQuery.ts';
import { saved } from '#lib/server/api/saved.ts';
import type { Category, Preferences, WordPage, WordStats } from '#lib/types/backend.ts';
import type { Actions, PageServerLoad } from './$types';

const PAGE_SIZE = 40;

export const load: PageServerLoad = async ({ url, locals: { api } }) => {
	const query = readQuery(url.searchParams);
	const [found, categories, stats, preferences] = await Promise.all([
		api.get<WordPage>('/entries', {
			search: query.search,
			category_id: query.category,
			sort: query.sort,
			page: query.page,
			page_size: PAGE_SIZE
		}),
		api.get<Category[]>('/categories'),
		api.get<WordStats>('/entries/stats'),
		api.get<Preferences>('/preferences')
	]);

	// The last word of the last page may just have been deleted
	const pages = Math.max(1, Math.ceil(found.total / PAGE_SIZE));
	if (query.page > pages) redirect(303, url.pathname + queryAddress(query, { page: pages }));

	return {
		query,
		words: found.items,
		found: found.total,
		pages,
		categories,
		total: stats.total,
		wordsPerCategory: Object.fromEntries(
			stats.by_category.map(({ category_id, count }) => [category_id, count])
		),
		preferences
	};
};

export const actions: Actions = {
	changeWord: async ({ request, locals }) => {
		const form = await request.formData();
		const read = readNewWord(form);
		if ('problems' in read) return fail(422, { message: Object.values(read.problems)[0] });
		return saved(locals.api.patch(`/entries/${Number(textIn(form, 'id'))}`, read.word));
	},
	deleteWord: async ({ request, locals }) => {
		const id = Number(textIn(await request.formData(), 'id'));
		return saved(locals.api.delete(`/entries/${id}`));
	}
};
