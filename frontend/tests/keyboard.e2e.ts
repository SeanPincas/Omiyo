import { expect, test, type Page } from '@playwright/test';
import { beVisitor, signIn } from './support/fakeClerk.ts';

const BACKEND = 'http://localhost:4174';
const keyboard = (page: Page) => page.getByRole('region', { name: 'Keyboard' });
const button = (page: Page) => page.getByRole('button', { name: 'Keyboard', exact: true });
const press = async (page: Page, ...names: string[]) => {
	for (const name of names) await keyboard(page).getByRole('button', { name, exact: true }).click();
};

test.use({ viewport: { width: 1536, height: 695 } });

test('it types kana and letters into the field on the landing page', async ({
	page,
	context,
	baseURL
}) => {
	await beVisitor(context, baseURL!);
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	const word = page.getByRole('textbox', { name: 'A word in kana' });
	await word.fill('');
	await button(page).click();
	await expect(word).toBeFocused();

	await press(page, 'か ka', 'Two dots, か to が', 'つ tsu', 'Small, つ to っ', 'こ ko', 'う u');
	await expect(word).toHaveValue('がっこう');
	await expect(page.locator('.samples .choice').first()).toHaveText(/がっこう\s*gakkou/);
	await press(page, 'Backspace', 'Backspace');
	await expect(word).toHaveValue('がっ');

	await word.fill('');
	await press(page, 'QWERTY', 't', 'o', 'r', 'i');
	await expect(word).toHaveValue('とり');
	await expect(word).toBeFocused();

	// The button closes it, and so does the X
	await button(page).click();
	await expect(keyboard(page)).toHaveCount(0);
	await button(page).click();
	await press(page, 'Close the keyboard');
	await expect(keyboard(page)).toHaveCount(0);
});

test('it can be moved, and remembers its keys and colors', async ({ page, context, baseURL }) => {
	await beVisitor(context, baseURL!);
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	await button(page).click();
	await page.waitForTimeout(600);
	const before = (await keyboard(page).boundingBox())!;
	expect(Math.abs(before.x + before.width / 2 - 1536 / 2)).toBeLessThan(10);

	const grip = (await page.getByRole('button', { name: 'Move the keyboard' }).boundingBox())!;
	await page.mouse.move(grip.x + 60, grip.y + 20);
	await page.mouse.down();
	await page.mouse.move(grip.x + 260, grip.y + 70, { steps: 5 });
	await page.mouse.up();
	const after = (await keyboard(page).boundingBox())!;
	expect(Math.round(after.x - before.x)).toBe(200);
	expect(Math.round(after.y - before.y)).toBe(50);

	await press(page, 'Katakana');
	await page.getByRole('switch', { name: 'Light keyboard' }).click();
	await page.reload();
	await page.waitForLoadState('networkidle');
	await button(page).click();
	await expect(page.getByRole('switch', { name: 'Light keyboard' })).toBeChecked();
	await expect(keyboard(page).getByRole('button', { name: 'ア a', exact: true })).toBeVisible();
});

test('it works in a dialog and in a search, and Enter sends the form', async ({
	page,
	context,
	baseURL
}) => {
	await fetch(`${BACKEND}/test/fail-with`);
	await signIn(context, baseURL!, 'user_test');
	await page.goto('/words');
	await page.waitForLoadState('networkidle');
	await page.getByRole('searchbox').click();
	await button(page).click();
	await press(page, 'QWERTY', 'd', 'o', 'g');
	await expect(page).toHaveURL(/search=dog$/);
	await expect(page.locator('main tbody tr')).toHaveCount(1);
	await press(page, 'Close the keyboard');

	await page.locator('main tbody tr').first().getByRole('button').first().click();
	await page.getByRole('button', { name: 'Edit' }).click();
	await page.getByRole('textbox', { name: 'Meaning' }).click();
	await button(page).click();
	await press(page, 'Space', 'Capital letter', 'X', 'y');
	await expect(page.getByRole('textbox', { name: 'Meaning' })).toHaveValue('dog Xy');
	await press(page, 'Enter');
	await expect(page.getByText('Changes saved')).toBeVisible();
	await page.getByRole('dialog').getByRole('button', { name: 'Close', exact: true }).click();
	// It came out of the dialog again
	await expect(button(page)).toBeVisible();
});

test('a phone has the same kana keys as a laptop', async ({ page, context, baseURL }) => {
	await beVisitor(context, baseURL!);
	await page.setViewportSize({ width: 375, height: 760 });
	await page.goto('/');
	await page.waitForLoadState('networkidle');
	const word = page.getByRole('textbox', { name: 'A word in kana' });
	await word.fill('');
	await button(page).click();
	await press(page, 'ね ne', 'こ ko');
	await expect(word).toHaveValue('ねこ');
	await expect(word).toHaveAttribute('inputmode', 'none');
	const { x, width } = (await keyboard(page).boundingBox())!;
	expect(x).toBeGreaterThanOrEqual(0);
	expect(x + width).toBeLessThanOrEqual(375);

	// The X stays inside on the smallest phones too
	await page.setViewportSize({ width: 320, height: 568 });
	const panel = (await keyboard(page).boundingBox())!;
	const close = (await page.getByRole('button', { name: 'Close the keyboard' }).boundingBox())!;
	expect(close.x + close.width).toBeLessThanOrEqual(panel.x + panel.width);
	await press(page, 'Close the keyboard');
	await expect(word).not.toHaveAttribute('inputmode');
});
