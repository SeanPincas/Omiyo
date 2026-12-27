import { expect, test } from '@playwright/test';
import { beVisitor } from './support/fakeClerk.ts';

test.beforeEach(async ({ page, context, baseURL }) => {
	await beVisitor(context, baseURL!);
	await page.setViewportSize({ width: 1280, height: 700 });
	await page.goto('/');
	await expect(page.locator('.brush-scrollbar')).toBeVisible();
});

test('dragging the brush moves the page, and it goes all the way', async ({ page }) => {
	await page.mouse.move(1270, 60);
	await page.mouse.down();
	await page.mouse.move(1270, 200, { steps: 5 });
	expect(await page.evaluate(() => scrollY)).toBeGreaterThan(800);
	await page.mouse.move(1270, 699, { steps: 5 });
	await page.mouse.up();
	const left = await page.evaluate(
		() => document.documentElement.scrollHeight - innerHeight - scrollY
	);
	expect(left).toBeLessThanOrEqual(1);
	// Let go: moving the mouse does nothing more
	await page.mouse.move(1270, 100);
	expect(await page.evaluate(() => scrollY)).toBeGreaterThan(800);
});

test('pressing beside the brush brings it there', async ({ page }) => {
	await page.mouse.click(1270, 400);
	expect(await page.evaluate(() => scrollY)).toBeGreaterThan(1000);
});

test('scrolling leaves ink that dries away', async ({ page }) => {
	// Counts painted rows in the middle of the strip
	const paintedRows = () =>
		page.locator('.brush-scrollbar').evaluate((element) => {
			const canvas = element as HTMLCanvasElement;
			const middle = Math.floor(canvas.width / 2);
			const { data } = canvas.getContext('2d')!.getImageData(middle, 0, 1, canvas.height);
			let rows = 0;
			for (let at = 3; at < data.length; at += 4) if (data[at] > 60) rows++;
			return rows;
		});
	const alone = await paintedRows();
	await page.mouse.move(600, 400);
	await page.mouse.wheel(0, 1500);
	await expect.poll(paintedRows, { intervals: [20] }).toBeGreaterThan(alone + 20);
	await expect.poll(paintedRows).toBeLessThanOrEqual(alone + 1);
});

test('at the end the ink becomes a ball: hold it to go up, tap it to reach the top', async ({
	page
}) => {
	const ball = page.getByRole('button', { name: 'Back to top' });
	const toTheEnd = () =>
		page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
	await expect(ball).toBeHidden();
	await toTheEnd();
	await expect(ball).toBeVisible();

	const end = await page.evaluate(() => scrollY);
	await ball.hover();
	await page.mouse.down();
	await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(end - 300);
	await expect(ball).toBeHidden();
	await page.mouse.up();
	const stopped = await page.evaluate(() => scrollY);
	expect(stopped).toBeGreaterThan(0);
	await page.waitForTimeout(200);
	expect(await page.evaluate(() => scrollY)).toBe(stopped);

	await toTheEnd();
	await ball.click();
	await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});
