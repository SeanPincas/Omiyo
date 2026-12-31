import { fail, redirect } from '@sveltejs/kit';
import { readNewWord, textIn } from '#lib/features/words/newWord.ts';
import { queryAddress, readQuery } from '#lib/features/words/wordQuery.ts';
import { addWord } from '#lib/server/api/addWord.ts';
import { saveCategory } from '#lib/server/api/saveCategory.ts';
import { saved } from '#lib/server/api/saved.ts';
import type {
	Category,
	Preferences,
	ToLearnPage,
	WordPage,
	WordStats
} from '#lib/types/backend.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url, locals: { api } }) => {
	const query = readQuery(url.searchParams);
	const preferences = await api.get<Preferences>('/preferences');
	const perPage = preferences.words_per_page;
	const [found, categories, stats, toLearn] = await Promise.all([
		api.get<WordPage>('/entries', {
			search: query.search,
			category_id: query.category,
			sort: query.sort,
			page: query.page,
			page_size: perPage
		}),
		api.get<Category[]>('/categories'),
		api.get<WordStats>('/entries/stats'),
		// The list for later must never keep the words themselves away
		api.get<ToLearnPage>('/to-learn', { page_size: 100 }).catch(() => undefined)
	]);

	// The last word of the last page may just have been deleted
	const pages = Math.max(1, Math.ceil(found.total / perPage));
	if (query.page > pages) redirect(303, url.pathname + queryAddress(query, { page: pages }));

	return {
		query,
		words: found.items,
		found: found.total,
		perPage,
		categories,
		total: stats.total,
		wordsPerCategory: Object.fromEntries(
			stats.by_category.map(({ category_id, count }) => [category_id, count])
		),
		preferences,
		toLearn
	};
};

export const actions: Actions = {
	addWord,
	saveCategory,
	removeToLearn: async ({ request, locals }) => {
		const id = Number(textIn(await request.formData(), 'id'));
		return saved(locals.api.delete(`/to-learn/${id}`));
	},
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
