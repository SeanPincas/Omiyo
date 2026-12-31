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
	const words = page.locator('main tbody tr');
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
	await page.locator('main tbody tr').first().getByRole('button').first().click();
	const dialog = page.getByRole('dialog', { name: 'cat' });
	await expect(dialog).toContainText('Added 27 December 2026');
	await expect(dialog.getByRole('button', { name: 'Previous word' })).toBeDisabled();
	await page.keyboard.press('ArrowRight');
	await expect(page.getByRole('dialog', { name: 'dog' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('a word is changed', async ({ page }) => {
	await page.locator('main tbody tr').first().getByRole('button').first().click();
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
	const words = page.locator('main tbody tr');
	await words.first().getByRole('button').first().click();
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

test('the note and the example open from the table', async ({ page }) => {
	const url = `${BACKEND}/api/v1/entries/3`;
	const headers = { 'content-type': 'application/json' };
	const notes = { notes: 'My first word', example_sentence: '猫が好きです。' };
	await fetch(url, { method: 'PATCH', headers, body: JSON.stringify(notes) });
	await page.reload();

	const titles = page.getByRole('columnheader');
	await expect(titles).toHaveText([
		/Kanji/,
		/Kana/,
		/Sound/,
		/Meaning/,
		/Category/,
		/Notes \/ Examples/,
		/Added/
	]);
	await expect(page.getByRole('button', { name: /^Notes and examples of/ })).toHaveCount(3);
	await page.getByRole('button', { name: 'Notes and examples of cat' }).click();
	const dialog = page.getByRole('dialog', { name: 'Notes and examples' });
	await expect(dialog).toContainText('My first word');
	await expect(dialog).toContainText('猫が好きです。');
	await page.keyboard.press('Escape');

	// A word without notes has the button too, and leads to its form
	await page.getByRole('button', { name: 'Notes and examples of dog' }).click();
	await dialog.getByRole('button', { name: 'Write something' }).click();
	await expect(page.getByRole('heading', { name: 'Edit word' })).toBeVisible();
	await expect(page.getByRole('textbox', { name: 'Meaning' })).toHaveValue('dog');
});

test('a word to learn is added to the words, and another one removed', async ({ page }) => {
	// The preview under the categories opens the same list as the tab on the edge
	await expect(page.getByRole('button', { name: /^To learn 2/ })).toHaveCount(2);
	await page.getByRole('button', { name: /^To learn 2.*Open$/s }).click();
	const list = page.getByRole('dialog', { name: 'To learn' });
	await list.getByRole('button', { name: 'Remove apple' }).click();
	await expect(list.getByRole('listitem')).toHaveCount(1);

	await list.getByRole('button', { name: 'Add rain to your words' }).click();
	const form = page.getByRole('dialog', { name: 'Add to your words' });
	await expect(form.getByRole('textbox', { name: 'Meaning' })).toHaveValue('rain');
	await form.getByRole('button', { name: 'Save word' }).click();
	await expect(form).toBeHidden();
	await expect(list).toContainText('Nothing here yet');
	await expect(page.locator('main tbody tr')).toHaveCount(4);
	expect(await savedThings()).toEqual([
		expect.objectContaining({ method: 'DELETE', path: '/to-learn/22' }),
		expect.objectContaining({
			path: '/entries',
			body: expect.objectContaining({ kanji: '雨', hiragana: 'あめ', category_id: 1 })
		})
	]);
});

for (const [width, height] of [
	[320, 640],
	[375, 780],
	[820, 1180]
] as const) {
	test(`the filter window has every filter at ${width}`, async ({ page }) => {
		await fetch(`${BACKEND}/test/all-categories`);
		await page.setViewportSize({ width, height });
		await page.reload();
		await page.getByRole('button', { name: 'Filters' }).click();
		const filters = page.getByRole('dialog', { name: 'Filters' });
		await filters.getByRole('link', { name: 'Oldest' }).click();
		await filters.getByRole('radio', { name: 'Animals, 3 words' }).check({ force: true });
		await expect(page).toHaveURL(/\/words$/); // Nothing changes yet
		await filters.getByRole('button', { name: 'Show 3 words' }).click();
		await expect(page).toHaveURL(/\?category=2&sort=oldest$/);
		await expect(filters).toBeHidden();

		await page.getByRole('button', { name: 'Filters, 2 used' }).click();
		await filters.getByRole('button', { name: 'Clear' }).click();
		await filters.getByRole('button', { name: 'Grid' }).click();
		await filters.getByRole('button', { name: 'Show 3 words' }).click();
		await expect(page).toHaveURL(/\/words$/);
		await expect(page.locator('main ul.grid')).toBeVisible();
		const over = () =>
			page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
		expect(await over()).toBe(0);
	});
}

test('a long list has pages, and the words per page are kept', async ({ page }) => {
	await fetch(`${BACKEND}/test/many-words`);
	await page.reload();
	const words = page.locator('main tbody tr');
	await expect(words).toHaveCount(10);
	await expect(page.getByText('1 to 10 of 64')).toBeVisible();

	await page.getByRole('link', { name: 'Page 7' }).click();
	await expect(page).toHaveURL(/\?page=7$/);
	await expect(words).toHaveCount(4);
	await expect(page.getByText('61 to 64 of 64')).toBeVisible();

	await page.getByRole('button', { name: '25' }).click();
	await expect(words).toHaveCount(25);
	await expect(page).toHaveURL(/\/words$/);
	await page.reload();
	await expect(words).toHaveCount(25);
	expect(await savedThings()).toContainEqual(
		expect.objectContaining({ path: '/preferences', body: { words_per_page: 25 } })
	);
});

test('a word is added in a window with the form of Home', async ({ page }) => {
	await page.getByRole('button', { name: 'Add a word' }).click();
	const form = page.getByRole('dialog', { name: 'Add a word' });
	await form.getByRole('radio', { name: 'Hiragana' }).check({ force: true });
	await form.locator('input[name="kana"]').pressSequentially('shimauma');
	await form.getByRole('textbox', { name: 'Meaning' }).fill('zebra');
	await form.getByRole('combobox', { name: 'Category' }).click();
	await form.getByRole('option', { name: 'Animals' }).click();
	await form.getByRole('button', { name: 'Save word' }).click();
	await expect(form).toBeHidden();
	await expect(page.locator('main tbody tr').first()).toContainText('zebra');
});

test('many categories scroll, and the words to learn stay under them', async ({ page }) => {
	await fetch(`${BACKEND}/test/all-categories`);
	await page.setViewportSize({ width: 1366, height: 650 });
	await page.reload();
	const categories = page.getByRole('navigation', { name: 'Categories' });
	expect(await categories.evaluate((list) => list.scrollHeight > list.clientHeight)).toBe(true);
	await expect(page.getByRole('button', { name: /^To learn 2.*Open$/s })).toBeInViewport({
		ratio: 1
	});
});

test('on a phone the words are cards, and a longer one has its own row', async ({ page }) => {
	const url = `${BACKEND}/api/v1/entries/3`;
	const headers = { 'content-type': 'application/json' };
	const long = { kanji: '自動販売機', hiragana: 'じどうはんばいき' };
	await fetch(url, { method: 'PATCH', headers, body: JSON.stringify(long) });
	await page.setViewportSize({ width: 375, height: 780 });
	await page.reload();
	await expect(page.locator('main table')).toBeHidden();

	const cards = page.locator('main .cards li');
	const widths = await cards.evaluateAll((all) => all.map((card) => card.clientWidth));
	expect(widths[0]).toBeGreaterThan(widths[1] * 1.9);
	expect(widths[1]).toBe(widths[2]);
	await cards.nth(1).getByRole('button', { name: 'dog', exact: true }).click();
	await expect(page.getByRole('dialog', { name: 'dog' })).toBeVisible();
});
