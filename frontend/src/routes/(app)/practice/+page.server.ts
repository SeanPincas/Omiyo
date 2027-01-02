import { allWords } from '#lib/server/api/allWords.ts';
import type { Category, PracticeStats, Preferences } from '#lib/types/backend.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals: { api } }) => {
	const [stats, words, categories, preferences] = await Promise.all([
		api.get<PracticeStats>('/practice/stats'),
		allWords(api),
		api.get<Category[]>('/categories'),
		api.get<Preferences>('/preferences')
	]);
	return { stats, words, categories, form: preferences.practice_form };
};
