import { json } from '@sveltejs/kit';
import type { NewToLearnWord, ToLearnWord } from '#lib/types/backend.ts';
import type { RequestHandler } from './$types';

/** Puts words in the To learn list. Answers with the new ones: words they already have are left out. */
export const POST: RequestHandler = async ({ request, locals }) => {
	const words = (await request.json()) as NewToLearnWord[];
	return json(await locals.api.post<ToLearnWord[]>('/to-learn', { words }));
};
