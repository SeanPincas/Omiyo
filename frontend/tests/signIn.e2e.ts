import { expect, test } from '@playwright/test';
import { beVisitor, clerkSettings, signIn } from './support/fakeClerk.ts';

const BACKEND = 'http://localhost:4174';

test.afterEach(() => fetch(`${BACKEND}/test/fail-with`));

test('a visitor is sent to the sign-in page, and the page is remembered', async ({
	page,
	context,
	baseURL
}) => {
	await beVisitor(context, baseURL!);
	await page.goto('/words?sort=oldest');

	await expect(page).toHaveURL(`/signin?next=${encodeURIComponent('/words?sort=oldest')}`);
	await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
	await expect(page.getByText('Log in to continue.')).toBeVisible();

	// After signing in, the login page leads back to where they wanted to go.
	await signIn(context, baseURL!, 'user_test');
	await page.reload();
	await expect(page).toHaveURL('/words?sort=oldest');
});

test('logging in and creating an account share one page', async ({ page, context, baseURL }) => {
	await beVisitor(context, baseURL!);
	await page.goto('/signin?next=%2Fwords');
	const tabs = page.getByRole('navigation', { name: 'Log in or register' });
	await expect(tabs.getByRole('link', { name: 'Log in' })).toHaveAttribute('aria-current', 'page');

	await expect(page.locator('.hanging.rolled')).toHaveCount(0); // It opened

	// Only the form changes: the painting is not made again, and glides down to the lake
	const painting = await page.locator('.tall-picture').elementHandle();
	await tabs.getByRole('link', { name: 'Register' }).click();
	await expect(page).toHaveURL('/signin?next=%2Fwords');
	// The scroll rolls up, changes its form, and falls open again
	await expect(page.locator('.hanging.rolled')).toHaveCount(1);
	await expect(page.getByRole('heading', { name: 'Start your journal' })).toBeVisible();
	await expect(page.locator('.hanging.rolled')).toHaveCount(0);
	// It only opens when the painting has settled
	const moving = await page
		.locator('.tall-picture')
		.evaluate((picture) => picture.getAnimations().length);
	expect(moving).toBe(0);
	await expect(page.getByText('Your journal begins with one word.')).toBeInViewport();
	expect(await painting.evaluate((element) => element.isConnected)).toBe(true);
	await expect(page.locator('.lower')).toBeInViewport();
	await expect(page.locator('.upper')).not.toBeInViewport();

	await tabs.getByRole('link', { name: 'Log in' }).click();
	await expect(page).toHaveURL('/signin?next=%2Fwords');
	await expect(page.locator('.upper')).toBeInViewport();
});

for (const [address, title] of [
	['/signin', 'Log in to your journal'],
	['/signin?register', 'Start your journal']
]) {
	test(`the scroll at ${address} is closed first, then opens`, async ({
		page,
		context,
		baseURL
	}) => {
		await beVisitor(context, baseURL!);
		// Closed in the page the server sends, so it never flashes open
		const html = await (await context.request.get(address)).text();
		expect(html).toMatch(/class="hanging[^"]* rolled/);
		await page.goto(address);
		await expect(page.locator('.hanging.rolled')).toHaveCount(0);
		await expect(page.getByRole('heading', { name: title })).toBeVisible();
	});
}

test('the name ripples into Japanese and back, and nothing below it moves', async ({
	page,
	context,
	baseURL
}) => {
	await beVisitor(context, baseURL!);
	await page.setViewportSize({ width: 1536, height: 695 });
	await page.goto('/signin?register');
	const words = page.locator('.lower .words');
	const below = await words.locator('.subtitle').boundingBox();
	const japanese = words.locator('.other');
	// While it ripples, every strip has its own copy
	await expect(japanese).toHaveCount(1, { timeout: 12_000 });
	await expect(japanese).toHaveText('お美代 おみよ — omiyo');
	expect(await words.locator('.subtitle').boundingBox()).toEqual(below);
	await expect(japanese).toHaveCount(0, { timeout: 12_000 });
});

for (const [button, title] of [
	['Sign in', 'Log in to your journal'],
	['Start learning', 'Start your journal'],
	['Start your vocabulary journal', 'Start your journal'],
	['Create your Omiyo journal', 'Start your journal'],
	['Log in', 'Log in to your journal']
]) {
	test(`"${button}" on the landing page opens /signin: ${title}`, async ({
		page,
		context,
		baseURL
	}) => {
		await beVisitor(context, baseURL!);
		await page.setViewportSize({ width: 1280, height: 720 });
		await page.goto('/');
		await page.getByRole('link', { name: button, exact: true }).click();
		await expect(page).toHaveURL('/signin');
		await expect(page.getByRole('heading', { name: title })).toBeVisible();
		await expect(page.getByRole('dialog')).toHaveCount(0);
	});
}

test('a refresh stays on the register tab, and a link to log in still opens log in', async ({
	page,
	context,
	baseURL
}) => {
	await beVisitor(context, baseURL!);
	await page.setViewportSize({ width: 1280, height: 720 });
	await page.goto('/signin?register#/verify-email-address');
	await expect(page).toHaveURL('/signin#/verify-email-address');
	await page.reload();
	await expect(page).toHaveURL('/signin#/verify-email-address');
	await expect(page.getByRole('heading', { name: 'Start your journal' })).toBeVisible();

	await page.locator('.logo-link').click();
	await page.getByRole('link', { name: 'Sign in', exact: true }).click();
	await expect(page.getByRole('heading', { name: 'Log in to your journal' })).toBeVisible();
});

test('the popup changes tabs, keeps the typed word, and closes', async ({
	page,
	context,
	baseURL
}) => {
	await beVisitor(context, baseURL!);
	await page.goto('/');
	const word = page.getByRole('textbox', { name: 'A word in kana' });
	const start = page.getByRole('link', { name: 'Start with this word' });
	const popup = page.getByRole('dialog');

	await word.fill('山');
	await start.click();
	await expect(popup).toBeHidden();
	await expect(word).toBeFocused();

	await word.fill('ねこ');
	await start.click();
	await popup.getByRole('link', { name: 'Log in' }).click();
	await expect(popup.getByRole('heading', { name: 'Log in to your journal' })).toBeVisible();
	await popup.getByRole('button', { name: 'Close' }).click();
	await expect(popup).toBeHidden();
	await expect(word).toHaveValue('ねこ');
});

test('a signed-in user sees their profile on the landing page, and no log in', async ({
	page,
	context,
	baseURL
}) => {
	await signIn(context, baseURL!, 'user_test');
	await page.setViewportSize({ width: 1280, height: 720 });
	await page.goto('/');
	const profile = page.locator('header a.profile');
	await expect(profile).toBeVisible();
	// Only the picture in the bar. The name is for screen readers.
	await expect(profile).toHaveText('');
	await expect(profile).toHaveAccessibleName(/open your journal/);
	await expect(page.getByRole('link', { name: 'Sign in', exact: true })).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Log in', exact: true })).toHaveCount(0);
	await page.getByRole('link', { name: 'Open your vocabulary journal' }).click();
	await expect(page).toHaveURL('/home');
});

for (const [width, height] of [
	[320, 568],
	[375, 760],
	[820, 1100],
	[1536, 639],
	[1920, 911]
]) {
	test(`the sign-in page fits ${width} by ${height}`, async ({ page, context, baseURL }) => {
		await beVisitor(context, baseURL!);
		await page.setViewportSize({ width, height });
		await page.goto('/signin?register');
		const scroll = (await page.locator('.hanging').boundingBox())!;
		expect(scroll.x).toBeGreaterThan(0);
		expect(scroll.x + scroll.width).toBeLessThan(width);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
	});
}

test('a signed-in user sees data from the backend', async ({ page, context, baseURL }) => {
	await signIn(context, baseURL!, 'user_test');
	await page.goto('/home');
	await expect(page.getByRole('button', { name: 'Edit Animals, 3 words' })).toBeVisible();

	const headers = (await (await fetch(`${BACKEND}/test/last-headers`)).json()) as Record<
		string,
		string
	>;
	expect(headers.authorization).toMatch(/^Bearer .+\..+\..+$/);
	expect(headers['x-internal-key']).toBe('test-key');
	expect(headers['x-visitor-address']).toBeTruthy();
});

test('secrets never reach the browser', async ({ page, context, baseURL }) => {
	await signIn(context, baseURL!, 'user_test');
	const texts: Promise<string>[] = [];
	page.on('response', (response) => {
		if (response.url().startsWith(baseURL!)) texts.push(response.text().catch(() => ''));
	});
	await page.goto('/home');
	await page.waitForLoadState('load');

	const everything = (await Promise.all(texts)).join('\n');
	expect(everything).toContain(clerkSettings.PUBLIC_CLERK_PUBLISHABLE_KEY);
	expect(everything).not.toContain(clerkSettings.CLERK_SECRET_KEY);
	expect(everything).not.toContain('localhost:4174');
	expect(everything).not.toContain('test-key');
});

test('a forged sign-in is not accepted', async ({ context, baseURL }) => {
	await signIn(context, baseURL!, 'user_test');
	const session = (await context.cookies()).find((cookie) => cookie.name === '__session')!;
	const [header, claims, signature] = session.value.split('.');
	const forged = Buffer.from(claims, 'base64url').toString().replace('user_test', 'user_boss');
	const value = [header, Buffer.from(forged).toString('base64url'), signature].join('.');
	await context.addCookies([{ name: '__session', value, url: baseURL! }]);

	const response = await context.request.get('/home', { maxRedirects: 0 });
	expect(response.status()).not.toBe(200);
});

test('backend problems show a message, not a broken page', async ({ page, context, baseURL }) => {
	await signIn(context, baseURL!, 'user_test');
	await fetch(`${BACKEND}/test/fail-with?status=429`);
	const response = await page.goto('/home');

	expect(response?.status()).toBe(429);
	await expect(page.getByText('The backend said no.')).toBeVisible();
	await expect(page.getByRole('link', { name: 'Go to Omiyo' })).toBeVisible();
});

test('a page that does not exist says so', async ({ page, context, baseURL }) => {
	await beVisitor(context, baseURL!);
	const response = await page.goto('/nothing-here');

	expect(response?.status()).toBe(404);
	await expect(page.getByRole('heading', { name: 'This page does not exist' })).toBeVisible();
});
