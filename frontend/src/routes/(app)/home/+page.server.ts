import { addWord } from '#lib/server/api/addWord.ts';
import { saveCategory } from '#lib/server/api/saveCategory.ts';
import type {
	Category,
	Preferences,
	Progress,
	ToLearnPage,
	WordPage,
	WordStats
} from '#lib/types/backend.ts';
import type { Actions, PageServerLoad } from './$types';

/** The most the backend gives at once. Enough to practice with and to know what is saved. */
const NEWEST = 100;
/** The most the word list on this page can show */
const LISTED = 8;

export const load: PageServerLoad = async ({ locals: { api } }) => {
	const [categories, stats, newest, listed, preferences, progress, toLearn] = await Promise.all([
		api.get<Category[]>('/categories'),
		api.get<WordStats>('/entries/stats'),
		api.get<WordPage>('/entries', { page_size: NEWEST }),
		// By meaning, because the newest words have their own place on the page
		api.get<WordPage>('/entries', { page_size: LISTED, sort: 'alphabetical' }),
		api.get<Preferences>('/preferences'),
		api.get<Progress>('/progress'),
		// Only the tutorial needs it, so Home also opens without it
		api.get<ToLearnPage>('/to-learn', { page_size: 100 }).catch(() => undefined)
	]);
	return {
		categories,
		wordsPerCategory: Object.fromEntries(
			stats.by_category.map(({ category_id, count }) => [category_id, count])
		),
		newest: newest.items,
		listed: listed.items,
		preferences,
		progress,
		toLearn
	};
};

export const actions: Actions = {
	addWord,
	saveCategory
};
