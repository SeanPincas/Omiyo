import { expect, test } from '@playwright/test';
import { beVisitor, signIn } from './support/fakeClerk.ts';

const BACKEND = 'http://localhost:4174';
const savedThings = async () => (await (await fetch(`${BACKEND}/test/saved`)).json()) as unknown[];

test.use({ timezoneId: 'UTC', viewport: { width: 1536, height: 864 } });

test.beforeEach(async ({ page, context, baseURL }) => {
	await fetch(`${BACKEND}/test/fail-with`);
	await signIn(context, baseURL!, 'user_test');
	await page.goto('/home');
	// The page is ready when the browser has taken over
	await page.waitForLoadState('networkidle');
});

test('a word is typed, its kanji picked, and saved with an example', async ({ page }) => {
	await page.getByRole('textbox', { name: 'How it sounds' }).pressSequentially('hashi');
	await page.getByRole('button', { name: 'bridge' }).click();
	await expect(page.getByRole('textbox', { name: 'Meaning' })).toHaveValue('bridge');
	await page.getByRole('textbox', { name: 'Japanese' }).fill('橋をわたります。');
	await expect(page.getByText('hashi o watarimasu')).toBeVisible();
	await page.getByRole('textbox', { name: 'English' }).fill('I cross the bridge.');

	// Nothing is sent while something is missing
	await page.getByRole('button', { name: 'Save word' }).click();
	await expect(page.getByText('Choose a category.')).toBeVisible();
	expect(await savedThings()).toEqual([]);

	await page.getByRole('combobox', { name: 'Category' }).click();
	await page.getByRole('option', { name: 'Daily Life' }).click();
	await page.getByRole('button', { name: 'Save word' }).click();
	await expect(page.getByText('Saved 橋')).toBeVisible();

	expect(await savedThings()).toMatchObject([
		{
			path: '/entries',
			body: {
				category_id: 1,
				kanji: '橋',
				hiragana: 'はし',
				romaji: 'hashi',
				meaning: 'bridge',
				example_sentence: '橋をわたります。',
				example_meaning: 'I cross the bridge.'
			}
		}
	]);
	// The form is empty again, and the word is the newest one
	await expect(page.getByRole('textbox', { name: 'How it sounds' })).toHaveValue('');
	await expect(
		page.getByRole('region', { name: 'Newest words' }).getByRole('listitem').first()
	).toContainText('橋');
});

test('a word that is not saved stays in the form', async ({ page }) => {
	await page.getByRole('textbox', { name: 'How it sounds' }).fill('とけい');
	// Not a known word, so the kanji can be typed
	await page.getByRole('textbox', { name: 'Kanji' }).fill('時計');
	await page.getByRole('textbox', { name: 'Meaning' }).fill('clock');
	await page.getByRole('combobox', { name: 'Category' }).click();
	await page.getByRole('option', { name: 'Daily Life' }).click();
	await fetch(`${BACKEND}/test/fail-with?status=409`);
	await page.getByRole('button', { name: 'Save word' }).click();

	await expect(page.getByText('The backend said no.')).toBeVisible();
	await expect(page.getByRole('textbox', { name: 'Kanji' })).toHaveValue('時計');
	await expect(page.getByRole('textbox', { name: 'Meaning' })).toHaveValue('clock');
});

test('example and note take turns, and switching loses nothing', async ({ page }) => {
	const japanese = page.getByRole('textbox', { name: 'Japanese' });
	const note = page.getByRole('textbox', { name: 'Note' });
	await japanese.fill('ねこです');
	await expect(note).toBeHidden();
	await page.getByRole('radio', { name: 'Note' }).check({ force: true });
	await expect(japanese).toBeHidden();
	await note.fill('Seen at the park');
	await page.getByRole('radio', { name: 'Example' }).check({ force: true });
	await expect(japanese).toHaveValue('ねこです');
});

test('the search finds words', async ({ page }) => {
	const list = page.getByRole('region', { name: 'Words', exact: true });
	await expect(list.getByRole('listitem')).toHaveCount(3);
	await expect(list.getByRole('listitem').first()).toContainText('ねこ — neko');
	await page.getByRole('searchbox').fill('dog');
	await expect(list.getByRole('listitem')).toHaveText([/犬/]);
	await page.getByRole('searchbox').fill('zebra');
	await expect(list.getByText('No word matches.')).toBeVisible();
});

test('an answer is shown, and only the practice is saved', async ({ page }) => {
	const practice = page.getByRole('region', { name: 'Practice' });
	await practice.getByRole('button').first().click();
	await expect(practice.getByRole('status')).toHaveText(/^(Yes, that is it|It means .+)\.$/);
	await expect.poll(savedThings).toMatchObject([{ path: '/reviews/events' }]);
	await practice.getByRole('button', { name: 'Next word' }).click();
	await expect(practice.getByRole('status')).toHaveText('What does this mean?');
});

test('one modal adds and changes a category', async ({ page }) => {
	await page.getByRole('button', { name: 'Add category' }).click();
	await page.getByRole('textbox', { name: 'Name' }).fill('Songs');
	await page.getByRole('radio', { name: 'music' }).check({ force: true });
	await page.getByRole('button', { name: 'Save', exact: true }).click();
	await expect(page.getByRole('dialog')).toHaveCount(0);

	await page.getByRole('button', { name: /^Edit Animals/ }).click();
	await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Animals');
	await page.getByRole('textbox', { name: 'Name' }).fill('Pets');
	await page.getByRole('button', { name: 'Save', exact: true }).click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	expect(await savedThings()).toEqual([
		{ method: 'POST', path: '/categories', body: { name: 'Songs', icon: 'music' } },
		{ method: 'PATCH', path: '/categories/2', body: { name: 'Pets', icon: 'paw-print' } }
	]);
});

test('settings change how much is shown', async ({ page }) => {
	await expect(page.getByText(/Next at/)).toBeVisible();
	await page.getByRole('button', { name: 'Menu' }).click();
	await page.getByRole('link', { name: 'Settings' }).click();
	const day = page.getByRole('group', { name: 'Words of the day' });
	await day.getByRole('radio', { name: 'Calm, 1' }).check({ force: true });
	await expect(page.getByText('Saved', { exact: true })).toBeVisible();
	await page.getByRole('combobox', { name: 'Weekly goal' }).click();
	await page.getByRole('option', { name: '30 new words' }).click();
	await expect.poll(savedThings).toMatchObject([
		{ path: '/preferences', body: { words_of_the_day: 'calm' } },
		{ path: '/preferences', body: { weekly_goal: 30 } }
	]);
	await page.getByRole('link', { name: 'Home', exact: true }).click();
	await expect(page.getByRole('heading', { name: 'Word of the day' })).toBeVisible();
	await expect(page.getByText(/Next at/)).toHaveCount(0);
});

test('a word typed on the landing page is waiting on Home', async ({ page, context, baseURL }) => {
	await context.clearCookies();
	await beVisitor(context, baseURL!);
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	await page.getByRole('textbox', { name: 'A word in kana' }).fill('ねこ');
	await page.getByRole('link', { name: 'Start with this word' }).click();
	await signIn(context, baseURL!, 'user_test');
	await page.goto('/home');
	await expect(page.getByRole('textbox', { name: 'How it sounds' })).toHaveValue('ねこ');
});

for (const [width, height] of [
	[320, 568],
	[375, 800],
	[768, 1024],
	[1024, 700],
	[1280, 720],
	[1920, 911]
]) {
	test(`Home fits ${width} by ${height}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
	});
}

for (const [width, height] of [
	[1440, 900],
	[1536, 695],
	[1920, 911],
	[2560, 1300]
]) {
	test(`Home follows the window at ${width} by ${height}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		const box = async (name: string) => (await page.locator(`main > .${name}`).boundingBox())!;
		const [words, add, practice, categories] = [
			await box('words'),
			await box('add'),
			await box('practice'),
			await box('categories')
		];
		const all = practice.x + practice.width - words.x;
		expect(add.width / all).toBeGreaterThanOrEqual(0.699);
		expect(Math.abs(words.width - practice.width)).toBeLessThan(1);
		// The paper is always whole in the window. A high window shows the last row too.
		expect(add.y + add.height).toBeLessThanOrEqual(height);
		if (height >= 800) expect(categories.y + categories.height).toBeLessThanOrEqual(height);
	});
}
