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
	await page.getByRole('link', { name: 'Date Added' }).click();
	await expect(words.first()).toContainText('amazing');
	await page.getByRole('link', { name: 'Daily Life' }).click();
	await expect(page).toHaveURL(/\?category=1&sort=oldest$/);
	await expect(page.getByText('No words in this category yet')).toBeVisible();
	await page.goBack();
	await expect(words).toHaveCount(3);
});

test('the column titles sort the table', async ({ page }) => {
	const title = (name: string) => page.getByRole('columnheader', { name });
	await expect(title('Date Added')).toHaveAttribute('aria-sort', 'descending');

	for (const [name, sort] of [
		['Kanji', 'kanji'],
		['Kana', 'kana'],
		['Sound', 'sound'],
		['Meaning', 'alphabetical']
	]) {
		await title(name).getByRole('link').click();
		await expect(page).toHaveURL(new RegExp(`\\?sort=${sort}$`));
		await expect(title(name)).toHaveAttribute('aria-sort', 'ascending');
		await expect(title('Date Added')).not.toHaveAttribute('aria-sort');
	}
	await expect(page.locator('main tbody tr').first()).toContainText('amazing');

	// The same title again: backwards
	await title('Meaning').getByRole('link').click();
	await expect(page).toHaveURL(/\?sort=alphabetical-backwards$/);
	await expect(title('Meaning')).toHaveAttribute('aria-sort', 'descending');
	await expect(page.locator('main tbody tr').first()).toContainText('dog');
	await title('Date Added').getByRole('link').click();
	await expect(page).toHaveURL(/\/words$/);
	await expect(title('Category').getByRole('link')).toHaveCount(0);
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
	// The keys go to another word, and never move the window sideways
	expect(await page.getByRole('dialog').evaluate((box) => box.scrollLeft)).toBe(0);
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

test('the form of a saved word is filled in with all of it', async ({ page }) => {
	const url = `${BACKEND}/api/v1/entries/3`;
	const headers = { 'content-type': 'application/json' };
	await fetch(url, { method: 'PATCH', headers, body: JSON.stringify({ notes: 'Two ears' }) });
	await page.reload();
	await page.getByRole('button', { name: 'cat', exact: true }).click();
	await page.getByRole('button', { name: 'Edit', exact: true }).click();

	const form = page.getByRole('dialog', { name: 'Edit word' });
	await expect(form.getByRole('textbox', { name: 'How it sounds' })).toHaveValue('ねこ');
	await expect(form.getByRole('button', { name: /猫/, pressed: true })).toBeVisible();
	await expect(form.getByText('Animals')).toBeVisible();
	await expect(form.getByRole('img', { name: 'The note is written' })).toBeVisible();
	await expect(form.getByRole('img', { name: 'The example is written' })).toHaveCount(0);

	// Closing it changes nothing, and goes back to the word
	await form.getByRole('button', { name: 'Close', exact: true }).click();
	await expect(page.getByRole('dialog', { name: 'cat' })).toBeVisible();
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
		/Notes \/ Examples/,
		/Category/,
		/Date Added/
	]);
	// Laptops have the sentences in the row
	await expect(page.getByRole('row', { name: 'My first word' })).toContainText('猫が好きです。');
	await expect(page.getByRole('button', { name: /^Notes and examples of/ })).toHaveCount(0);

	// Tablets have a button
	await page.setViewportSize({ width: 820, height: 900 });
	await expect(page.getByRole('row', { name: 'My first word' })).toHaveCount(0);
	await expect(page.getByRole('button', { name: /^Notes and examples of/ })).toHaveCount(3);
	await page.getByRole('button', { name: 'Notes and examples of cat' }).click();
	const dialog = page.getByRole('dialog', { name: 'Notes and examples' });
	await expect(dialog).toContainText('My first word');
	await expect(dialog).toContainText('猫が好きです。');
	await page.keyboard.press('Escape');

	// A word without notes has the button too, and leads to its form
	await page.getByRole('button', { name: 'Notes and examples of dog' }).click();
	await dialog.getByRole('button', { name: 'Write something' }).click();
	await expect(page.getByRole('dialog', { name: 'Edit word' })).toBeVisible();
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
		// The field opens the categories as tiles. Escape or a tap beside them closes them, not the window.
		const category = filters.getByRole('combobox', { name: 'Category' });
		await expect(category).toHaveText('All words');
		await category.click();
		await category.press('Escape');
		await expect(filters.getByRole('option')).toHaveCount(0);
		await category.click();
		await page.mouse.click(5, 5);
		await expect(filters.getByRole('option')).toHaveCount(0);
		await expect(filters).toBeVisible();
		await category.click();
		await filters.getByRole('option', { name: 'Animals, 3' }).click();
		await expect(category).toHaveText('Animals');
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

	await page.getByRole('button', { name: 'Words per page: 10' }).click();
	await expect(words).toHaveCount(25);
	await expect(page).toHaveURL(/\/words$/);
	await page.reload();
	await expect(words).toHaveCount(25);
	expect(await savedThings()).toContainEqual(
		expect.objectContaining({ path: '/preferences', body: { words_per_page: 25 } })
	);
});

test('a scrollbar beside the categories covers no number', async ({ page }) => {
	await fetch(`${BACKEND}/test/all-categories`);
	for (const [width, height] of [
		[1024, 640],
		[1366, 641],
		[1536, 639],
		[1920, 700]
	]) {
		await page.setViewportSize({ width, height });
		await page.reload();
		const list = page.getByRole('navigation', { name: 'Categories' });
		const over = await list.evaluate((box) => {
			const end = box.getBoundingClientRect().left + box.clientWidth;
			return [...box.querySelectorAll('.count, .name')].filter(
				(part) =>
					part.getBoundingClientRect().right > end || part.scrollWidth > part.clientWidth + 1
			).length;
		});
		expect(over, `${width}x${height}`).toBe(0);
	}
});

test('only a word without kanji shows its sound spelled', async ({ page }) => {
	const rows = page.locator('main tbody tr');
	await expect(rows.filter({ hasText: 'amazing' }).locator('.sound')).toHaveText('su - go - i');
	await expect(rows.filter({ hasText: 'dog' }).locator('.sound')).toHaveText('inu');
});

test('a long list scrolls in its own place, with its titles and the pages in sight', async ({
	page
}) => {
	await fetch(`${BACKEND}/test/many-words`);
	await page.reload();
	// One button goes round the amounts. Pressed quickly, only the last one counts.
	const amount = page.getByRole('button', { name: /^Words per page/ });
	for (const next of [25, 30, 50]) {
		await amount.click();
		await expect(amount).toContainText(String(next));
	}
	const words = page.locator('main tbody tr');
	await expect(words).toHaveCount(50);

	expect(
		await page.evaluate(
			() => document.documentElement.scrollHeight - document.documentElement.clientHeight
		)
	).toBe(0);
	await words.last().scrollIntoViewIfNeeded();
	await expect(words.last()).toBeInViewport();
	await expect(page.getByRole('link', { name: 'Date Added' })).toBeInViewport();
	await expect(page.getByText('1 to 50 of 64')).toBeInViewport();

	// The next page starts at its first word
	await page.getByRole('link', { name: 'Page 2' }).click();
	await expect(words).toHaveCount(14);
	await expect(words.first()).toBeInViewport();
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
	const bottom = (part: string) =>
		page.locator(part).evaluate((box) => Math.round(box.getBoundingClientRect().bottom));
	expect(await bottom('.side > :last-child')).toBe(await bottom('.foot'));
	// It fills the room under the categories
	const top = await page
		.locator('.side > :last-child')
		.evaluate((box) => Math.round(box.getBoundingClientRect().top));
	expect(top - (await bottom('.side > nav'))).toBeLessThanOrEqual(17);
	await expect(page.getByRole('button', { name: /^To learn 2.*Open$/s })).toBeInViewport({
		ratio: 1
	});
});

test('without words the middle says so, and the row with the pages stays', async ({ page }) => {
	await page.getByRole('searchbox').fill('zzz');
	await expect(page.getByText('No word matches')).toBeVisible();
	await expect(page.getByText('0 words')).toBeInViewport();
	const middle = (part: string) =>
		page.locator(part).evaluate((box) => {
			const { left, width } = box.getBoundingClientRect();
			return left + width / 2;
		});
	expect(Math.abs((await middle('.none .empty')) - (await middle('.foot')))).toBeLessThan(8);
	await page.getByRole('link', { name: 'Show all words' }).click();
	await expect(page.locator('main tbody tr')).toHaveCount(3);
});

test('a slow answer shows that the words are fetched', async ({ page }) => {
	await page.route('**/__data.json*', async (route) => {
		await new Promise((done) => setTimeout(done, 1500));
		await route.continue();
	});
	await page.getByRole('link', { name: 'Date Added' }).click();
	await expect(page.getByText('Fetching words')).toBeVisible();
	await expect(page.getByText('Fetching words')).toBeHidden();
	await expect(page.locator('main tbody tr')).toHaveCount(3);
});

test('half of the last category in sight tells that there are more, and the scrollbar hides', async ({
	page
}) => {
	await fetch(`${BACKEND}/test/all-categories`);
	const categories = page.getByRole('navigation', { name: 'Categories' });
	const cut = () =>
		categories.evaluate((list) => {
			const end = list.getBoundingClientRect().bottom;
			const last = [...list.children]
				.map((item) => item.getBoundingClientRect())
				.findLast(({ top }) => top < end - 1)!;
			return (end - last.top) / last.height;
		});
	for (const height of [768, 700, 639]) {
		await page.setViewportSize({ width: 1536, height });
		await page.reload();
		await expect.poll(cut).toBeCloseTo(0.5, 1);
	}

	await expect(categories).toHaveCSS('scrollbar-color', /rgba\(0, 0, 0, 0\) rgba/);
	await categories.hover();
	await page.mouse.wheel(0, 40);
	await expect(categories).toHaveCSS('scrollbar-color', /rgb\(184, 50, 50\)/);
	await expect(categories).toHaveCSS('scrollbar-color', /rgba\(0, 0, 0, 0\) rgba/);
	await expect.poll(cut).toBeCloseTo(0.5, 1);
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
