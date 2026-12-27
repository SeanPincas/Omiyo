import type { Preferences } from '#lib/types/backend.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
	preferences: await locals.api.get<Preferences>('/preferences')
});
