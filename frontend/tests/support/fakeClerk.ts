import { createPrivateKey, createPublicKey, generateKeyPairSync, sign } from 'node:crypto';
import type { BrowserContext } from '@playwright/test';

// Tests cannot use a real Clerk account, so they sign their own tokens. The website and
// the pretend backend are told to trust this key instead of Clerk's.

const ADDRESS = 'test.clerk.accounts.dev';

// Made once, then shared with the test processes through the environment.
process.env.TEST_CLERK_KEY ??= generateKeyPairSync('rsa', { modulusLength: 2048 })
	.privateKey.export({ type: 'pkcs8', format: 'pem' })
	.toString();

const privateKey = createPrivateKey(process.env.TEST_CLERK_KEY);

export const clerkSettings = {
	PUBLIC_CLERK_PUBLISHABLE_KEY: `pk_test_${Buffer.from(`${ADDRESS}$`).toString('base64')}`,
	CLERK_SECRET_KEY: 'sk_test_only_for_tests',
	CLERK_JWT_KEY: createPublicKey(privateKey).export({ type: 'spki', format: 'pem' }).toString()
};

const encode = (data: object) => Buffer.from(JSON.stringify(data)).toString('base64url');

function makeToken(clerkId: string, origin: string, secondsLeft: number): string {
	const now = Math.floor(Date.now() / 1000);
	const content = [
		// Clerk's label for a sign-in token.
		encode({ alg: 'RS256', typ: 'JWT', kid: 'test-key', cat: 'cl_B7d4PD111AAA' }),
		encode({
			sub: clerkId,
			sid: 'sess_test',
			iss: `https://${ADDRESS}`,
			azp: origin,
			iat: now - 10,
			nbf: now - 10,
			exp: now + secondsLeft
		})
	].join('.');
	return `${content}.${sign('sha256', Buffer.from(content), privateKey).toString('base64url')}`;
}

/** Opens the site as a visitor, without contacting the real Clerk. */
export async function beVisitor(context: BrowserContext, origin: string) {
	await context.route(`https://${ADDRESS}/**`, (route) => route.abort());
	await context.addCookies([{ name: '__clerk_db_jwt', value: 'test-browser', url: origin }]);
}

/** Opens the site as a signed-in person. */
export async function signIn(
	context: BrowserContext,
	origin: string,
	clerkId: string,
	secondsLeft = 300
) {
	await beVisitor(context, origin);
	const signedInAt = String(Math.floor(Date.now() / 1000) - 60);
	await context.addCookies([
		{ name: '__session', value: makeToken(clerkId, origin, secondsLeft), url: origin },
		{ name: '__client_uat', value: signedInAt, url: origin }
	]);
}
