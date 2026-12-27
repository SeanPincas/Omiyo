/// <reference types="svelte-clerk/env" />
import type { Api } from '#lib/server/api/client.ts';

// See https://svelte.dev/docs/kit/types#app.d.ts
declare global {
	namespace App {
		interface Locals {
			/** Talks to the backend as the signed-in person. */
			api: Api;
		}
	}
}

export {};
