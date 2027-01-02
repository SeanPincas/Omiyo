import { expect, test, type Page } from '@playwright/test';
import { signIn } from './support/fakeClerk.ts';

const BACKEND = 'http://localhost:4174';
const savedThings = async () =>
	(await (await fetch(`${BACKEND}/test/saved`)).json()) as { path: string; body: unknown }[];

test.use({ timezoneId: 'UTC', viewport: { width: 1536, height: 695 } });

test.beforeEach(async ({ page, context, baseURL }) => {
	await fetch(`${BACKEND}/test/new-user`);
	await signIn(context, baseURL!, 'user_test');
	await page.goto('/home');
});

const note = (page: Page) => page.getByRole('complementary', { name: 'Tutorial' });

async function saveWord(page: Page, typed: string, category: string) {
	await page.getByRole('textbox', { name: 'How it sounds' }).pressSequentially(typed);
	await page
		.getByRole('group', { name: 'Which one do you mean?' })
		.getByRole('button')
		.first()
		.click();
	await page.getByRole('combobox', { name: 'Category' }).click();
	await page.getByRole('option', { name: category }).click();
	await page.getByRole('button', { name: 'Save word' }).click();
}

test('a new user saves three words, and it does not start again', async ({ page }) => {
	const dialog = page.getByRole('dialog', { name: 'What do you want to learn first?' });
	await dialog.getByRole('button', { name: 'Katakana' }).click();
	const first = page.getByRole('dialog', { name: /^Let’s get started with these 3 words/ });
	await expect(first).toContainText('1/3');
	await expect(first).toContainText('ネコ');
	await first.getByRole('button', { name: 'Save this word' }).click();

	await expect(note(page)).toContainText('Type “neko” here.');
	await expect(page.getByRole('textbox', { name: 'How it sounds' })).toBeFocused();
	await page.getByRole('textbox', { name: 'How it sounds' }).pressSequentially('neko');
	await expect(note(page)).toContainText('Pick ネコ.');
	await page.getByRole('button', { name: /ネコ/ }).click();
	await expect(note(page)).toContainText('Choose a category, like Animals.');
	await page.getByRole('combobox', { name: 'Category' }).click();
	await page.getByRole('option', { name: 'Animals' }).click();
	await expect(note(page)).toContainText('Now press Save word.');
	await page.getByRole('button', { name: 'Save word' }).click();

	await expect(note(page)).toContainText('2/3');
	// A refresh goes on with the second word
	await page.reload();
	await expect(note(page)).toContainText('2/3');
	await saveWord(page, 'rabu', 'Daily Life');
	await expect(note(page)).toContainText('3/3');
	await saveWord(page, 'mochi', 'Daily Life');

	const end = page.getByRole('dialog', { name: 'Your journal has begun' });
	await expect(end.getByRole('listitem')).toHaveText([/ネコ/, /ラブ/, /モチ/]);
	await end.getByRole('button', { name: 'See my words' }).click();
	await expect(page).toHaveURL('/words');
	const saved = await savedThings();
	expect(saved).toContainEqual(
		expect.objectContaining({
			path: '/entries',
			body: expect.objectContaining({ kanji: null, katakana: 'ラブ', meaning: 'love' })
		})
	);
	expect(saved).toContainEqual(expect.objectContaining({ body: { tutorial_done: true } }));
	await page.goto('/home');
	await page.waitForLoadState('networkidle');
	await expect(page.getByRole('dialog')).toHaveCount(0);
});

const question = (page: Page) =>
	page.getByRole('dialog', { name: 'What do you want to learn first?' });

test('closed before the end, it comes back and goes on with the next word', async ({ page }) => {
	await question(page).getByRole('button', { name: 'Skip' }).click();
	await expect(page.getByRole('dialog')).toHaveCount(0);
	await page.reload();
	await question(page).getByRole('button', { name: 'Hiragana' }).click();
	await page.getByRole('button', { name: 'Save this word' }).click();
	await saveWord(page, 'neko', 'Animals');
	await expect(note(page)).toContainText('2/3');
	await note(page).getByRole('button', { name: 'Skip' }).click();
	await expect(note(page)).toHaveCount(0);

	await page.reload();
	await question(page).getByRole('button', { name: 'Hiragana' }).click();
	await expect(page.getByRole('dialog', { name: 'Let’s go on with:' })).toContainText('2/3');
	expect(await savedThings()).not.toContainEqual(
		expect.objectContaining({ body: { tutorial_done: true } })
	);
});

test('skipped words wait in the To learn list', async ({ page }) => {
	await question(page).getByRole('button', { name: 'Kanji' }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Skip' }).click();
	await expect(page.getByText('3 words are in To learn')).toBeVisible();
	expect(await savedThings()).toEqual([
		{
			method: 'POST',
			path: '/to-learn',
			body: {
				words: [
					{ kanji: '猫', hiragana: 'ねこ', katakana: null, meaning: 'cat', category_id: 2 },
					expect.objectContaining({ kanji: '愛', meaning: 'love' }),
					expect.objectContaining({ kanji: '餅', meaning: 'rice cake' })
				]
			}
		}
	]);
});

test('it is over when the three words are in the journal, wherever they were added', async ({
	page
}) => {
	async function learnLater(word: string, category?: string) {
		await page.goto('/words');
		await page.waitForLoadState('networkidle');
		await page.getByRole('button', { name: /^To learn.*Open$/s }).click();
		await page.getByRole('button', { name: `Add ${word} to your words` }).click();
		const form = page.getByRole('dialog', { name: 'Add to your words' });
		if (category) {
			await form.getByRole('combobox', { name: 'Category' }).click();
			await form.getByRole('option', { name: category }).click();
		}
		await form.getByRole('button', { name: 'Save word' }).click();
		await expect(form).toBeHidden();
	}
	const done = expect.objectContaining({ body: { tutorial_done: true } });

	await question(page).getByRole('button', { name: 'Hiragana' }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Skip' }).click();
	await expect(page.getByText('3 words are in To learn')).toBeVisible();

	// Two from the To learn list are not enough
	await learnLater('cat');
	await learnLater('love', 'Daily Life');
	await page.goto('/home');
	await question(page).getByRole('button', { name: 'Skip' }).click();
	expect(await savedThings()).not.toContainEqual(done);

	// The third in the form of Home, without the tutorial
	await page.getByRole('textbox', { name: 'How it sounds' }).pressSequentially('mochi');
	await page.getByRole('textbox', { name: 'Meaning' }).fill('rice cake');
	await page.getByRole('combobox', { name: 'Category' }).click();
	await page.getByRole('option', { name: 'Daily Life' }).click();
	await page.getByRole('button', { name: 'Save word' }).click();
	await expect.poll(async () => (await savedThings()).at(-1)?.path).toBe('/entries');
	await expect.poll(async () => (await savedThings()).length).toBe(4);
	await page.goto('/home');
	await expect.poll(savedThings).toContainEqual(done);
	await expect(page.getByRole('dialog')).toHaveCount(0);
	const lists = (await savedThings()).filter(({ path }) => path === '/to-learn');
	expect(lists).toHaveLength(1); // The second skip had nothing new to keep
});

test('it is over with 100 words of any kind, but Settings can still show it', async ({ page }) => {
	const done = expect.objectContaining({ body: { tutorial_done: true } });
	await fetch(`${BACKEND}/test/many-words?count=99`);
	await page.goto('/home');
	await expect(question(page)).toBeVisible();
	expect(await savedThings()).not.toContainEqual(done);

	await fetch(`${BACKEND}/test/many-words?count=100`);
	await page.goto('/home');
	await expect.poll(savedThings).toContainEqual(done);
	await expect(page.getByRole('dialog')).toHaveCount(0);

	await page.goto('/settings');
	await page.getByRole('link', { name: 'Show the tutorial again' }).click();
	await expect(question(page)).toBeVisible();
});

test('it stays away for 6 hours when they ask for it', async ({ page }) => {
	await page.clock.install();
	await page.reload();
	await question(page).getByRole('checkbox', { name: 'Don’t show again for 6 hours' }).check();
	await question(page).getByRole('button', { name: 'Skip' }).click();
	await page.reload();
	await page.waitForLoadState('networkidle');
	await expect(page.getByRole('dialog')).toHaveCount(0);

	// Settings can always start it
	await page.goto('/settings');
	await page.getByRole('link', { name: 'Show the tutorial again' }).click();
	await expect(question(page)).toBeVisible();

	await page.clock.fastForward('06:00:01');
	await page.goto('/home');
	await expect(question(page)).toBeVisible();
});
