import { fail } from '@sveltejs/kit';
import { ApiError } from './apiError.ts';

/** For form actions: waits for the backend, and shows its own message when it refuses. */
export async function saved(request: Promise<unknown>) {
	try {
		await request;
	} catch (error) {
		if (!(error instanceof ApiError)) throw error;
		return fail(error.status, { message: error.details[0]?.message ?? error.message });
	}
}
