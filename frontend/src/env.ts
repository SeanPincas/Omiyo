import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';
import { clerkEnvVars } from 'svelte-clerk/env';
import { requiredKey } from './lib/server/requiredKey.ts';
import { requiredUrl } from './lib/server/requiredUrl.ts';

/** Building the site needs no settings. Running it does. */
function whenRunning(check: (value: string | undefined) => string) {
	return (value: string | undefined): string => (building ? (value ?? '') : check(value));
}

// Private unless marked public: private values never reach the browser.
export const variables = defineEnvVars({
	API_URL: {
		description: 'Address of the FastAPI backend, without /api/v1.',
		schema: whenRunning(requiredUrl('API_URL', 'http://localhost:8000'))
	},
	INTERNAL_API_KEY: {
		description: 'Proves to the backend that a request came from this server.',
		schema: (value) => value ?? ''
	},
	...clerkEnvVars(),
	CLERK_SECRET_KEY: {
		description: 'Secret key of our Clerk app.',
		schema: whenRunning(requiredKey('CLERK_SECRET_KEY', 'sk_'))
	},
	PUBLIC_CLERK_PUBLISHABLE_KEY: {
		public: true,
		description: 'Public key of our Clerk app. Safe to show.',
		schema: whenRunning(requiredKey('PUBLIC_CLERK_PUBLISHABLE_KEY', 'pk_'))
	}
});
