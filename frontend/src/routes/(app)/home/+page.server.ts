import { fail } from '@sveltejs/kit';
import { readNewWord, textIn } from '#lib/features/words/newWord.ts';
import { ApiError } from '#lib/server/api/apiError.ts';
import type { Category, Preferences, Progress, WordPage, WordStats } from '#lib/types/backend.ts';
import type { Actions, PageServerLoad } from './$types';

/** The most the backend gives at once. Enough to practice with and to know what is saved. */
const NEWEST = 100;
/** The most the word list on this page can show */
const LISTED = 8;

export const load: PageServerLoad = async ({ locals: { api } }) => {
	const [categories, stats, newest, listed, preferences, progress] = await Promise.all([
		api.get<Category[]>('/categories'),
		api.get<WordStats>('/entries/stats'),
		api.get<WordPage>('/entries', { page_size: NEWEST }),
		// By meaning, because the newest words have their own place on the page
		api.get<WordPage>('/entries', { page_size: LISTED, sort: 'alphabetical' }),
		api.get<Preferences>('/preferences'),
		api.get<Progress>('/progress')
	]);
	return {
		categories,
		wordsPerCategory: Object.fromEntries(
			stats.by_category.map(({ category_id, count }) => [category_id, count])
		),
		newest: newest.items,
		listed: listed.items,
		preferences,
		progress
	};
};

export const actions: Actions = {
	addWord: async ({ request, locals }) => {
		const read = readNewWord(await request.formData());
		if ('problems' in read) return fail(422, { message: Object.values(read.problems)[0] });
		return saved(locals.api.post('/entries', read.word));
	},
	saveCategory: async ({ request, locals }) => {
		const form = await request.formData();
		const category = { name: textIn(form, 'name'), icon: textIn(form, 'icon') };
		const id = Number(textIn(form, 'id'));
		return saved(
			id
				? locals.api.patch(`/categories/${id}`, category)
				: locals.api.post('/categories', category)
		);
	}
};

/** Shows the backend's own message when it refuses something. */
async function saved(request: Promise<unknown>) {
	try {
		await request;
	} catch (error) {
		if (!(error instanceof ApiError)) throw error;
		return fail(error.status, { message: error.details[0]?.message ?? error.message });
	}
}
