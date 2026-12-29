import { json } from '@sveltejs/kit';
import type { KnownWord } from '#lib/features/words/wordFinder.ts';
import type { RequestHandler } from './$types';

/** Passes a question of the add-word form on to the dictionary. */
export const GET: RequestHandler = async ({ url, locals }) =>
	json(
		await locals.api.get<KnownWord[]>('/dictionary/words', {
			sound: url.searchParams.get('sound'),
			writing: url.searchParams.get('writing')
		})
	);
