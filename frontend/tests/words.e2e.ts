import { expect, test } from '@playwright/test';
import { signIn } from './support/fakeClerk.ts';

const BACKEND = 'http://localhost:4174';
const savedThings = async () =>
	(await (await fetch(`${BACKEND}/test/saved`)).json()) as { method: string; path: string }[];

test.use({ timezoneId: 'UTC', viewport: { width: 1536, height: 864 } });

test.beforeEach(async ({ page, context, baseURL }) => {
	await fetch(`${BACKEND}/test/fail-with`);
	await signIn(context, baseURL!, 'user_test');
	await page.goto('/words');
	// The page is ready when the browser has taken over
	await page.waitForLoadState('networkidle');
});

test('search, category and order are kept in the address', async ({ page }) => {
	const words = page.locator('main section li');
	await expect(words).toHaveCount(3);

	await page.getByRole('searchbox', { name: 'Search your words' }).fill('dog');
	await expect(words).toHaveCount(1);
	await expect(page).toHaveURL(/\/words\?search=dog$/);
	await expect(page.getByRole('searchbox')).toBeFocused();

	await page.getByRole('searchbox').fill('');
	await expect(words).toHaveCount(3);
	await page.getByRole('link', { name: 'Oldest' }).click();
	await expect(words.first()).toContainText('amazing');
	await page.getByRole('link', { name: 'Daily Life' }).click();
	await expect(page).toHaveURL(/\?category=1&sort=oldest$/);
	await expect(page.getByText('No words in this category yet.')).toBeVisible();
	await page.goBack();
	await expect(words).toHaveCount(3);
});

test('the choice for the grid is kept', async ({ page }) => {
	await page.getByRole('button', { name: 'Grid' }).click();
	await expect(page.locator('main ul.grid')).toBeVisible();
	await expect
		.poll(savedThings)
		.toEqual([expect.objectContaining({ path: '/preferences', body: { words_view: 'grid' } })]);
	await page.reload();
	await expect(page.locator('main ul.grid')).toBeVisible();
});

test('a word is opened, and the arrow keys go to the next', async ({ page }) => {
	await page.locator('main section li').first().getByRole('button').click();
	const dialog = page.getByRole('dialog', { name: 'cat' });
	await expect(dialog).toContainText('Added 27 December 2026');
	await expect(dialog.getByRole('button', { name: 'Previous word' })).toBeDisabled();
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('dialog', { name: 'dog' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('a word is changed', async ({ page }) => {
	await page.locator('main section li').first().getByRole('button').click();
	await page.getByRole('button', { name: 'Edit' }).click();
	const meaning = page.getByRole('textbox', { name: 'Meaning' });
	await expect(meaning).toHaveValue('cat');
	await meaning.fill('');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByText('Type what it means.')).toBeVisible();
	expect(await savedThings()).toEqual([]);

	await meaning.fill('my cat');
	await page.getByRole('button', { name: 'Save changes' }).click();
	await expect(page.getByRole('heading', { name: 'my cat' }).last()).toBeVisible();
	expect(await savedThings()).toEqual([
		expect.objectContaining({
			method: 'PATCH',
			path: '/entries/3',
			body: expect.objectContaining({ kanji: '猫', hiragana: 'ねこ', meaning: 'my cat' })
		})
	]);
});

test('a word is only deleted after a second yes', async ({ page }) => {
	const words = page.locator('main section li');
	await words.first().getByRole('button').click();
	await page.getByRole('button', { name: 'Delete' }).click();
	await expect(page.getByRole('heading', { name: 'Delete 猫?' })).toBeVisible();
	await page.getByRole('button', { name: 'Keep it' }).click();
	expect(await savedThings()).toEqual([]);

	await page.getByRole('button', { name: 'Delete' }).click();
	await page.getByRole('button', { name: 'Delete word' }).click();
	await expect(words).toHaveCount(2);
	await expect(page.getByRole('dialog')).toHaveCount(0);
	expect(await savedThings()).toEqual([
		expect.objectContaining({ method: 'DELETE', path: '/entries/3' })
	]);
});
