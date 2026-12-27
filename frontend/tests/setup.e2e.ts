import { expect, test } from '@playwright/test';
import { beVisitor } from './support/fakeClerk.ts';

test('the app opens with its two fonts', async ({ page, context, baseURL }) => {
	await beVisitor(context, baseURL!);
	await page.goto('/');

	await expect(page.getByRole('heading', { level: 1 })).toHaveText(
		'Remember the Japanese you learn.'
	);

	const loadedFonts = await page.evaluate(async () => {
		await document.fonts.ready;
		return [...document.fonts]
			.filter((font) => font.status === 'loaded')
			.map((font) => font.family);
	});
	for (const family of ['Literata Variable', 'IBM Plex Sans JP']) {
		expect(loadedFonts.map((name) => name.replaceAll('"', ''))).toContain(family);
	}
});

test('an icon plays when its button is used, unless less motion is wanted', async ({
	page,
	context,
	baseURL
}) => {
	await beVisitor(context, baseURL!);
	await page.goto('/gold-reference');
	const button = page.getByRole('button', { name: 'Add category' });
	const playing = button.locator('.animate');

	await expect(playing).toHaveCount(0);
	await button.hover();
	await expect(playing).not.toHaveCount(0);
	await expect(playing).toHaveCount(0);

	await button.focus();
	await expect(playing).not.toHaveCount(0);
	await expect(playing).toHaveCount(0);

	await page.emulateMedia({ reducedMotion: 'reduce' });
	await button.blur();
	await button.focus();
	await page.waitForTimeout(200);
	await expect(playing).toHaveCount(0);
});
