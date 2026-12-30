import { expect, test } from '@playwright/test';
import { beVisitor } from './support/fakeClerk.ts';

test.beforeEach(async ({ page, context, baseURL }) => {
	await beVisitor(context, baseURL!);
	await page.goto('/');
});

test('typing kana, or its sound in English letters, shows the romaji', async ({ page }) => {
	const word = page.getByRole('textbox', { name: 'A word in kana' });
	const sounds = page.locator('.word-box .sounds');
	await expect(sounds).toHaveText('ya ma');

	await word.fill('');
	await word.pressSequentially('neko');
	await expect(word).toHaveValue('ねこ');
	await expect(sounds).toHaveText('ne ko');
	await expect(page.getByRole('radio', { name: 'ねこ, cat' })).toBeChecked();

	await word.fill('山');
	await expect(page.getByText('Kana only, please.')).toBeVisible();

	await page.locator('.choice', { hasText: 'さくら' }).click();
	await expect(word).toHaveValue('さくら');
	await expect(page.getByText('Kana only, please.')).toHaveCount(0);
});

test('the typed word becomes the first choice, before the sample words', async ({ page }) => {
	const word = page.getByRole('textbox', { name: 'A word in kana' });
	const choices = page.locator('.samples .choice');
	const lake = () => page.locator('section.lake').evaluate((element) => element.clientHeight);
	const height = await lake();
	await expect(choices).toHaveCount(4);

	await word.fill('');
	await word.pressSequentially('sushi');
	await expect(choices).toHaveCount(5);
	await expect(choices.first()).toHaveText(/すし\s*sushi/);
	const own = page.getByRole('radio', { name: 'すし, your word' });
	await expect(own).toBeChecked();
	expect(await lake()).toBe(height); // Nothing under it moves

	// It waits there while another word is tried
	await choices.last().click();
	await expect(word).toHaveValue('さくら');
	await expect(own).not.toBeChecked();
	await choices.first().click();
	await expect(word).toHaveValue('すし');

	// A sample word is not there twice
	await word.fill('');
	await word.pressSequentially('neko');
	await expect(choices).toHaveCount(4);
	await expect(page.getByRole('radio', { name: 'ねこ, cat' })).toBeChecked();
});

test('the word follows the chosen writing', async ({ page }) => {
	const word = page.getByRole('textbox', { name: 'A word in kana' });
	const choices = page.locator('.samples .choice');
	const write = (name: string) =>
		page.getByRole('radio', { name, exact: true }).check({ force: true });
	await word.fill('');
	await word.pressSequentially('tori');
	await expect(choices.first()).toHaveText(/とり\s*tori/);

	await write('Katakana');
	await expect(word).toHaveValue('トリ');
	await expect(choices.first()).toHaveText(/トリ\s*tori/);
	await expect(choices.last()).toHaveText(/バス\s*basu/);

	await write('Kanji');
	await expect(choices.first()).toHaveText(/鳥\s*tori/);
	await expect(page.getByRole('radio', { name: '鳥, bird' })).toBeChecked();
	await word.fill('');
	await word.pressSequentially('hashi');
	await expect(choices).toHaveText([/橋/, /箸/, /端/, /山/, /猫/, /水/, /花/]);
	await choices.nth(1).click();
	await expect(word).toHaveValue('はし');
	await expect(page.getByRole('radio', { name: '箸, chopsticks' })).toBeChecked();
	await word.fill('ぬぬぬ');
	await expect(page.getByText('Omiyo does not know a kanji for this yet.')).toBeVisible();
	await expect(choices).toHaveCount(4);
});

test('a long word keeps its squares and scrolls with the text cursor', async ({ page }) => {
	const word = page.getByRole('textbox', { name: 'A word in kana' });
	const paper = page.locator('.word-box .squares-scroller');
	const scrolled = () => paper.evaluate((element) => element.scrollLeft);

	await word.fill('');
	await word.pressSequentially('arigatougozaimasuarigatou');
	await expect(word).toHaveValue('ありがとうございますありがとう');
	const end = await scrolled();
	expect(end).toBeGreaterThan(100);

	// The sounds stay under their squares
	const lastSound = (await page.locator('.word-box .sounds span span').last().boundingBox())!;
	const box = (await paper.boundingBox())!;
	expect(lastSound.x + lastSound.width).toBeLessThan(box.x + box.width);

	for (let step = 0; step < 15; step++) await page.keyboard.press('ArrowLeft');
	await expect.poll(scrolled).toBe(0);
	await page.keyboard.press('End');
	await expect.poll(scrolled).toBe(end);

	await word.hover();
	await page.mouse.wheel(0, -200);
	await expect.poll(scrolled).toBeLessThan(end);
});

test('the sample words can be searched and opened', async ({ page }) => {
	const example = page.getByRole('region', { name: 'Keep every part of a word together.' });
	await example.getByRole('searchbox', { name: 'Search' }).fill('rain');
	await expect(example.getByRole('button')).toHaveCount(1);
	await example.getByRole('button', { name: '雨, rain' }).click();
	await expect(example.getByText('It is raining today.')).toBeVisible();

	await example.getByRole('searchbox', { name: 'Search' }).fill('zzz');
	await expect(example.getByText('No sample word matches.')).toBeVisible();
});

test('the review question shows its two answers one after the other', async ({ page }) => {
	const answer = page.locator('#review').getByRole('status');
	await expect(answer).toHaveText('');
	await page.getByRole('button', { name: 'What does this mean?' }).click();
	// The sun never moves while the answers come and go
	const moved = page.evaluate(async () => {
		const sun = document.querySelector('#review .sun')!;
		const place = () => sun.getBoundingClientRect().top + scrollY;
		const [start, end] = [place(), performance.now() + 9000];
		let most = 0;
		while (performance.now() < end) {
			most = Math.max(most, Math.abs(place() - start));
			await new Promise(requestAnimationFrame);
		}
		return most;
	});
	await expect(answer).toHaveText('Answer: ねこ means ne - ko');
	await expect(answer).toHaveText('');
	await expect(answer).toHaveText('Answer: 猫 means cat');
	await expect(answer).toHaveText('');
	expect(await moved).toBeLessThan(0.5);
});

test('the phone menu works with the keyboard', async ({ page }) => {
	await page.setViewportSize({ width: 375, height: 800 });
	const menu = page.getByRole('navigation', { name: 'Menu' });

	await page.getByRole('button', { name: 'Menu' }).press('Enter');
	await expect(menu).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(menu).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();

	await page.keyboard.press('Enter');
	await menu.getByRole('link', { name: 'How it works' }).click();
	await expect(menu).toHaveCount(0);
	await expect(page.getByRole('heading', { name: 'How Omiyo works' })).toBeInViewport();
});

test('every link leads to a page or section that exists', async ({ page }) => {
	const addresses = await page
		.locator('a[href]')
		.evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute('href')!))]);
	for (const address of addresses) {
		// The maker's own links, outside Omiyo, have a test of their own
		if (/^(https?|mailto):/.test(address)) continue;
		if (address.startsWith('#')) await expect(page.locator(address)).toHaveCount(1);
		else expect((await page.request.get(address)).status(), address).toBe(200);
	}
});

for (const [width, height] of [
	[1280, 720],
	[1536, 695],
	[1920, 911],
	[2560, 1300]
]) {
	test(`sections fill the window, up to a limit, at ${width} by ${height}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		await page.evaluate(() => document.fonts.ready);
		const header = (await page.locator('header').boundingBox())!;
		const wanted = Math.min(height - header.height, 920);
		const sections = await page
			.locator('.sections > section')
			.evaluateAll((all) => all.map((section) => section.getBoundingClientRect().height));
		expect(sections).toHaveLength(6);
		const [words, steps, categories, review, scripts, last] = sections;
		for (const tall of [words, categories, review]) {
			expect(Math.abs(tall - wanted)).toBeLessThanOrEqual(12);
		}
		// The last one shares the window with the footer
		const footer = (await page.locator('footer').boundingBox())!;
		const rest = Math.min(height - header.height - footer.height, 920);
		expect(Math.abs(last - rest)).toBeLessThanOrEqual(12);
		// The lily pads fit the window, and the scripts have little to show, so they stay short
		expect(steps).toBeLessThan(wanted);
		expect(scripts).toBeLessThan(wanted * 0.8);
	});
}

test('the footer is one slim row with the links to its maker', async ({ page }) => {
	const footer = page.locator('footer');
	for (const [name, address] of [
		['Facebook', 'https://www.facebook.com/seanedward.pincas'],
		['GitHub', 'https://github.com/SeanPincas'],
		['Email', 'mailto:seanpincas28@gmail.com'],
		['Portfolio', 'https://seanpincas-portfolio.vercel.app/']
	]) {
		await expect(footer.getByRole('link', { name })).toHaveAttribute('href', address);
	}
	await expect(footer.getByRole('link')).toHaveCount(4);
	expect((await footer.boundingBox())!.height).toBeLessThan(70);
});

test('a last word waits behind the end of the page, and only there', async ({ page }) => {
	const lastWord = page.getByText('— the end');
	await expect(lastWord).toHaveCount(0);
	await page.locator('footer').scrollIntoViewIfNeeded();
	await expect(lastWord).toHaveCount(1);
	// The footer covers it until the page is pulled up past its end
	const covered = await lastWord.evaluate((word) => {
		const { x, y } = word.getBoundingClientRect();
		return !!document.elementFromPoint(x + 2, y + 2)?.closest('footer');
	});
	expect(covered).toBe(true);
});

test('the lily pads show their writing one after another when they come into view', async ({
	page
}) => {
	const pads = page.locator('#how-it-works .pad.shown');
	await expect(pads).toHaveCount(0);
	await page.locator('#how-it-works ol').scrollIntoViewIfNeeded();
	await expect(pads).toHaveCount(3);

	// Then they change, one pad at a time
	const writing = page.locator('#how-it-works .writing');
	await expect(writing).toHaveText([/雨/, /Daily Life/, /sea/]);
	await expect(writing).toHaveText([/猫/, /Communication/, /friend/], { timeout: 12_000 });
});

for (const [width, height] of [
	[375, 800],
	[1024, 768],
	[1536, 695],
	[1920, 911]
]) {
	test(`the scene behind the lily pads is whole and leaves the words free at ${width}`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height });
		await page.emulateMedia({ reducedMotion: 'reduce' }); // The branch and the birds never rest
		const section = page.locator('#how-it-works');
		await section.scrollIntoViewIfNeeded();
		await section.locator('li').last().scrollIntoViewIfNeeded();
		for (const picture of await section.locator('.scene img').all()) {
			await picture.scrollIntoViewIfNeeded();
			await expect
				.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth))
				.toBeGreaterThan(0);
		}
		const lanterns = (await section.locator('.lanterns').last().boundingBox())!;
		const pine = (await section.locator('img.pine').boundingBox())!;
		const words = await section.locator('h2, h3, li > p').evaluateAll((items) =>
			items.flatMap((item) => {
				const range = document.createRange();
				range.selectNodeContents(item);
				return [...range.getClientRects()].map(({ x, y, width, height }) => ({
					x,
					y,
					width,
					height
				}));
			})
		);
		for (const word of words) {
			for (const part of [lanterns, pine]) {
				const apart =
					word.x + word.width <= part.x + 6 ||
					part.x + part.width <= word.x + 6 ||
					word.y + word.height <= part.y + 6 ||
					part.y + part.height <= word.y + 6;
				expect(apart, JSON.stringify({ word, part })).toBe(true);
			}
		}
	});
}

test('the lily pads stay still when less motion is wanted', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.reload();
	await page.locator('#how-it-works ol').scrollIntoViewIfNeeded();
	await expect(page.locator('#how-it-works .pad.shown')).toHaveCount(3);
	await page.waitForTimeout(4500);
	await expect(page.locator('#how-it-works .writing').first()).toHaveText(/雨/);
});

test('the boat stops when less motion is wanted', async ({ page }) => {
	const moving = () =>
		page
			.locator('.lake .boat')
			.evaluateAll((parts) => parts.map((part) => getComputedStyle(part).animationName !== 'none'));
	expect(await moving()).toEqual([true]);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	expect(await moving()).toEqual([false]);
});

for (const width of [
	320, 375, 430, 600, 753, 767, 768, 820, 1023, 1024, 1180, 1181, 1440, 1920, 2560
]) {
	test(`the painting meets the lake and nothing is too wide at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.reload();
		await page.evaluate(() => document.fonts.ready);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
			width
		);

		const valley = (await page.locator('.hero .painting').boundingBox())!;
		const water = (await page.locator('.lake .painting').boundingBox())!;
		expect(Math.abs(valley.y + valley.height - water.y)).toBeLessThanOrEqual(1);
		expect(Math.abs(valley.height - water.height)).toBeLessThanOrEqual(1);

		// The words and buttons never touch the sun. A line and the sun's picture both have
		// some empty space around them. From 1024px the picture also has birds on its left.
		const sun = (await page.locator('.hero .sun').boundingBox())!;
		const sunLeft = sun.x;
		const parts = await page.locator('.hero :is(h1, .text-lead, .button)').evaluateAll((items) =>
			items.flatMap((item) => {
				const range = document.createRange();
				range.selectNodeContents(item);
				const boxes = item.matches('.button')
					? [item.getBoundingClientRect()]
					: range.getClientRects();
				return [...boxes].map(({ top, right, bottom }) => ({ top, right, bottom }));
			})
		);
		for (const part of parts) {
			const beside = part.right <= sunLeft + 12;
			const above = part.bottom <= sun.y + 18;
			const below = part.top >= sun.y + sun.height - 8;
			expect(beside || above || below, JSON.stringify({ part, sun })).toBe(true);
		}

		// The boat never sails over the words.
		const boat = (await page.locator('.boat').boundingBox())!;
		const lines = await page.locator('.about :is(h2, p), .samples .choice').evaluateAll((items) =>
			items.flatMap((item) => {
				const range = document.createRange();
				range.selectNodeContents(item);
				return [...range.getClientRects()].map((box) => ({ ...box.toJSON() }) as DOMRect);
			})
		);
		for (const line of lines) {
			const apart =
				line.right <= boat.x ||
				line.left >= boat.x + boat.width ||
				line.bottom <= boat.y + 4 ||
				line.top >= boat.y + boat.height;
			expect(apart, JSON.stringify({ line, boat })).toBe(true);
		}
	});
}

for (const [width, height] of [
	[1024, 700],
	[1280, 650],
	[1366, 657],
	[1536, 730],
	[1920, 911],
	[2560, 1300]
]) {
	test(`the first screen shows everything down to the shore at ${width} by ${height}`, async ({
		page
	}) => {
		await page.setViewportSize({ width, height });
		const valley = (await page.locator('.hero .painting').boundingBox())!;
		const sun = (await page.locator('.hero .sun').boundingBox())!;
		const header = (await page.locator('header').boundingBox())!;

		expect(valley.y + valley.height).toBeLessThanOrEqual(height + 1);
		expect(sun.y).toBeGreaterThanOrEqual(header.height);
		await expect(page.getByRole('link', { name: 'See how it works' })).toBeInViewport();
	});
}
