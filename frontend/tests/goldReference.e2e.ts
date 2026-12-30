import { expect, test } from '@playwright/test';
import { beVisitor } from './support/fakeClerk.ts';

test.beforeEach(async ({ page, context, baseURL }) => {
	await beVisitor(context, baseURL!);
	await page.goto('/gold-reference');
});

test('a button that is saving ignores more clicks and keeps the focus', async ({ page }) => {
	const save = page.getByRole('button', { name: 'Save word' }).first();
	await save.click();

	const saving = page.getByRole('button', { name: 'Saving' });
	await expect(saving).toHaveAttribute('aria-busy', 'true');
	await expect(saving).toBeFocused();
	await saving.click({ force: true });
	await expect(page.getByText('Saved 1 times')).toBeVisible();

	await expect(page.getByRole('button', { name: 'Saving' })).toHaveCount(0);
	await save.click();
	await expect(page.getByText('Saved 2 times')).toBeVisible();
});

test('choices work with the keyboard and say what Japanese words mean', async ({ page }) => {
	const words = page.getByRole('group', { name: 'Pick a word' });
	await expect(words.getByRole('radio', { name: 'dog' })).toBeChecked();

	await words.getByRole('radio', { name: 'dog' }).focus();
	await page.keyboard.press('ArrowRight');
	await expect(words.getByRole('radio', { name: 'rain' })).toBeChecked();

	await page.getByRole('radio', { name: 'Culture' }).click();
	await expect(page.getByRole('radio', { name: 'Culture' })).toBeChecked();
	await expect(words.getByRole('radio', { name: 'rain' })).toBeChecked();
});

test('a button keeps its size when it is pointed at', async ({ page }) => {
	for (const name of ['Start your vocabulary journal', 'See how it works', 'Cancel']) {
		const button = page.locator('.button', { hasText: name }).first();
		await expect(button).toBeVisible();
		// Pointing scrolls to it, which would move it
		await button.scrollIntoViewIfNeeded();
		const before = await button.boundingBox();
		await button.hover();
		expect(await button.boundingBox()).toEqual(before);
	}
});

test('typing the sound and picking the kanji works with only a keyboard', async ({ page }) => {
	const sound = page.getByRole('combobox', { name: 'How it sounds' });
	const kanji = page.getByRole('textbox', { name: 'Kanji (if it has one)' });

	await sound.pressSequentially('hashi');
	await expect(sound).toHaveValue('はし');
	await expect(page.getByRole('option')).toHaveCount(4);

	await page.keyboard.press('ArrowDown');
	await expect(page.getByRole('option', { name: 'chopsticks' })).toHaveAttribute(
		'aria-selected',
		'true'
	);
	await page.keyboard.press('Enter');

	await expect(kanji).toHaveValue('箸');
	await expect(page.getByLabel('Meaning', { exact: true })).toHaveValue('chopsticks');
	await expect(page.getByRole('option')).toHaveCount(0);
	await expect(sound).toBeFocused();
});

test('the mouse can pick a kanji, and Escape closes the list', async ({ page }) => {
	const sound = page.getByRole('combobox', { name: 'How it sounds' });
	await sound.pressSequentially('shashin');
	await expect(page.getByRole('option')).toHaveCount(2);
	await page.keyboard.press('Escape');
	await expect(page.getByRole('option')).toHaveCount(0);

	await page.getByRole('button', { name: 'Show the kanji list' }).click();
	await page.getByRole('option', { name: 'photograph' }).click();
	await expect(sound).toHaveValue('しゃしん');
	await expect(page.getByLabel('Kanji (if it has one)')).toHaveValue('写真');
});

test('a Japanese keyboard is left alone while it is choosing', async ({ page, context }) => {
	const sound = page.getByRole('combobox', { name: 'How it sounds' });
	await sound.focus();
	const keyboard = await context.newCDPSession(page);

	await keyboard.send('Input.imeSetComposition', {
		text: 'hあs',
		selectionStart: 3,
		selectionEnd: 3
	});
	await expect(sound).toHaveValue('hあs');

	await keyboard.send('Input.insertText', { text: 'はし' });
	await expect(sound).toHaveValue('はし');
	await expect(page.getByRole('option')).toHaveCount(4);
});

test('the dropdown works with the keyboard and the mouse', async ({ page }) => {
	const category = page.getByRole('combobox', { name: 'Category', exact: true });
	await expect(category).toHaveText('Animals');

	await category.focus();
	await page.keyboard.press('Enter');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Enter');
	await expect(category).toHaveText('Daily Life');

	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('c');
	await page.keyboard.press('Escape');
	await expect(category).toHaveText('Daily Life');

	await category.click();
	await page.getByRole('option', { name: 'Culture' }).click();
	await expect(category).toHaveText('Culture');
});

test('switches and errors are clear to screen readers', async ({ page }) => {
	const romaji = page.getByRole('switch', { name: 'Show the romaji' });
	await expect(romaji).toBeChecked();
	await romaji.press('Space');
	await expect(romaji).not.toBeChecked();

	const wrong = page.getByLabel('Short meaning');
	await expect(wrong).toHaveAttribute('aria-invalid', 'true');
	await expect(wrong).toHaveAccessibleDescription('Write a meaning before saving.');
});

test('text, search, dropdown and Japanese boxes share one height', async ({ page }) => {
	for (const box of await page.locator('.field-box:not(.field-box-long)').all()) {
		expect((await box.boundingBox())!.height).toBe(56);
	}
});

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
	test(`nothing is wider than a ${width}px screen, and buttons are easy to tap`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height: 800 });
		const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
		expect(pageWidth).toBeLessThanOrEqual(width);

		for (const target of await page.locator('.button, .choice, .switch, .field-box').all()) {
			const box = (await target.boundingBox())!;
			expect(box.height).toBeGreaterThanOrEqual(44);
			expect(box.width).toBeGreaterThanOrEqual(40);
		}
	});
}
