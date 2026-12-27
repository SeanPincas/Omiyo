import { error } from '@sveltejs/kit';
import { PUBLIC_CLERK_PUBLISHABLE_KEY } from '$app/env/public';
import type { PageServerLoad } from './$types';

/** For developers only, so the live site, which uses Clerk's live keys, hides it. */
export const load: PageServerLoad = () => {
	if (PUBLIC_CLERK_PUBLISHABLE_KEY.startsWith('pk_live_')) error(404, 'Not found');
};
