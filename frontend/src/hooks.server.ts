import { redirect } from '@sveltejs/kit';
import { sequence, type Handle, type HandleServerError } from '@sveltejs/kit/hooks';
import { withClerkHandler } from 'svelte-clerk/server';
import { API_URL, INTERNAL_API_KEY } from '$app/env/private';
import { ApiError } from '#lib/server/api/apiError.ts';
import { createApi } from '#lib/server/api/client.ts';
import { redirectFor } from '#lib/server/pageAccess.ts';
import { addSafetyHeaders } from '#lib/server/safetyHeaders.ts';

const checkSignIn: Handle = (input) =>
	withClerkHandler({
		signInUrl: '/signin',
		signUpUrl: '/signin?register',
		// A sign-in that was made for another site does not count here
		authorizedParties: [input.event.url.origin]
	})(input);

const protectPages: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	addSafetyHeaders(response.headers, event.url, event.locals.auth().userId !== null);
	return response;
};

const guardPages: Handle = ({ event, resolve }) => {
	const signedIn = event.locals.auth().userId !== null;
	const target = redirectFor(event.route.id, event.url, signedIn);
	if (target) redirect(303, target);
	return resolve(event);
};

const connectBackend: Handle = ({ event, resolve }) => {
	event.locals.api = createApi({
		baseUrl: API_URL,
		internalKey: INTERNAL_API_KEY,
		visitorAddress: event.getClientAddress(),
		getToken: () => event.locals.auth().getToken()
	});
	return resolve(event);
};

export const handle = sequence(checkSignIn, protectPages, guardPages, connectBackend);

/** Shows backend problems with their own status and message instead of a plain 500. */
export const handleError: HandleServerError = ({ kind, error, event }) => {
	if (error instanceof ApiError) {
		if (error.status >= 500) {
			console.error(`Backend problem on ${event.url.pathname}:`, error.code, error.cause ?? '');
		}
		return { status: error.status, message: error.message };
	}
	if (kind === 'unknown') {
		console.error(`Unexpected error on ${event.url.pathname}:`, error);
		return { message: 'Something went wrong. Please try again.' };
	}
};
