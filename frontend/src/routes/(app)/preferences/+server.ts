import { json } from '@sveltejs/kit';
import type { PreferenceChanges, Preferences } from '#lib/types/backend.ts';
import type { RequestHandler } from './$types';

/** Changes what the user prefers. The backend checks the values. */
export const PATCH: RequestHandler = async ({ request, locals }) => {
	const changes = (await request.json()) as PreferenceChanges;
	return json(await locals.api.patch<Preferences>('/preferences', changes));
};
