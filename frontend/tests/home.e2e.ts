import { expect, test, type Page } from '@playwright/test';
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

const writeIn = (page: Page, writing: string) =>
	page.getByRole('radio', { name: writing, exact: true }).check({ force: true });

test('a word is typed, its kanji picked, and saved with an example', async ({ page }) => {
	await writeIn(page, 'Kanji');
	await page.getByRole('textbox', { name: 'How it sounds' }).pressSequentially('hashi');
	await page.getByRole('button', { name: 'bridge' }).click();
	await expect(page.getByRole('textbox', { name: 'Meaning' })).toHaveValue('bridge');
	await page.getByRole('button', { name: 'Example' }).click();
	await page.getByRole('textbox', { name: 'Japanese sentence' }).fill('橋をわたります。');
	await expect(page.getByText('hashi o watarimasu')).toBeVisible();
	await page.getByRole('textbox', { name: 'English sentence' }).fill('I cross the bridge.');
	await page.getByRole('button', { name: 'Done' }).click();

	// Nothing is sent while something is missing
	await page.getByRole('button', { name: 'Save word' }).click();
	await expect(page.getByText('Choose a category.')).toBeVisible();
	expect(await savedThings()).toEqual([]);

	await page.getByRole('combobox', { name: 'Category' }).click();
	await page.getByRole('option', { name: 'Daily Life' }).click();
	await page.getByRole('button', { name: 'Save word' }).click();
	const card = page.getByRole('status').filter({ hasText: 'Saved' });
	await expect(card).toContainText('橋');
	await expect(card).toContainText('hashi');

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
	await writeIn(page, 'Kanji');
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

test('one word in three writings', async ({ page }) => {
	const sound = page.getByRole('textbox', { name: 'How it sounds' });
	const choices = page.getByRole('group', { name: 'Which one do you mean?' }).getByRole('button');
	await sound.pressSequentially('shiro');
	await expect(choices).toHaveText([/しろ\s*white/, /しろ\s*castle/]);
	await choices.first().click();

	await writeIn(page, 'Katakana');
	await expect(sound).toHaveValue('シロ');
	await expect(page.getByRole('textbox', { name: 'Meaning' })).toHaveValue('white');

	await writeIn(page, 'Kanji');
	await expect(choices).toHaveText([/白/, /城/]);
	await expect(choices.first()).toHaveAttribute('aria-pressed', 'true');
	await expect(page.getByText('シロ in katakana')).toBeVisible();

	// A sound with many words shows five at a time
	await sound.fill('はし');
	await expect(choices).toHaveCount(5);
	await page.getByRole('button', { name: 'More words' }).click();
	await expect(choices).toHaveText([/階/, /愛し/]);
	await expect(page.getByRole('button', { name: 'More words' })).toBeDisabled();
	await page.getByRole('button', { name: 'Words before' }).click();
	await expect(choices.first()).toContainText('橋');

	// A kanji typed by hand does not stay for the next word
	await sound.fill('らむね');
	await page.getByRole('textbox', { name: 'Kanji' }).fill('檸檬');
	await sound.fill('あお');
	await expect(page.getByRole('textbox', { name: 'Kanji' })).toHaveValue('');

	// The next visit starts with the same writing
	await page.reload();
	await expect(page.getByRole('radio', { name: 'Kanji', exact: true })).toBeChecked();
});

test('a note and an example open in a dialog, and show in the form', async ({ page }) => {
	await page.getByRole('button', { name: 'Note' }).click();
	await page.getByRole('dialog').getByRole('textbox').fill('Seen at the park');
	await page.getByRole('button', { name: 'Done' }).click();
	await expect(page.getByRole('button', { name: 'Note Seen at the park' })).toBeVisible();
	await page.getByRole('button', { name: 'Example' }).click();
	await page.getByRole('textbox', { name: 'Japanese sentence' }).fill('ねこです');
	await page.keyboard.press('Escape');
	await page.getByRole('button', { name: 'Example ねこです' }).click();
	await expect(page.getByRole('textbox', { name: 'Japanese sentence' })).toHaveValue('ねこです');
});

test('the other sentence is filled in by a browser that can translate', async ({ page }) => {
	await page.addInitScript(() => {
		Object.assign(globalThis, {
			Translator: {
				availability: () => Promise.resolve('available'),
				create: () => Promise.resolve({ translate: () => Promise.resolve('It is a cat.') })
			}
		});
	});
	await page.reload();
	await page.waitForLoadState('networkidle');
	await page.getByRole('button', { name: 'Example' }).click();
	await page.getByRole('textbox', { name: 'Japanese sentence' }).pressSequentially('ねこです');
	await expect(page.getByRole('textbox', { name: 'English sentence' })).toHaveValue('It is a cat.');
	await expect(page.getByText('Translated by your browser.')).toBeVisible();
});

test('the search finds words', async ({ page }) => {
	const list = page.getByRole('region', { name: 'Words', exact: true });
	await expect(list.getByRole('listitem')).toHaveCount(3);
	// By meaning, from A to Z
	await expect(list.getByRole('listitem').nth(1)).toContainText('ねこ — neko');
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

test('an answered question stays after a refresh', async ({ page }) => {
	const practice = page.getByRole('region', { name: 'Practice' });
	await expect(practice.getByText(/Next at/)).toBeVisible();
	await practice.getByRole('button').first().click();
	const answer = await practice.getByRole('status').textContent();
	await page.reload();
	await expect(practice.getByRole('status')).toHaveText(answer!);
	await expect(practice.getByRole('button', { name: 'Next word' })).toBeVisible();
});

test('the practice on Home has its own amount', async ({ page }) => {
	await page.goto('/settings');
	const amount = page.getByRole('group', { name: 'Practice questions on Home each day' });
	await expect(amount.getByRole('radio', { name: 'Steady, 5' })).toBeChecked();
	await amount.getByRole('radio', { name: 'Intense, 8' }).check({ force: true });
	await expect
		.poll(savedThings)
		.toMatchObject([{ path: '/preferences', body: { questions_on_home: 'intense' } }]);
});

test('everything on Home shows a new word by itself', async ({ page }) => {
	const words = page.locator('.words');
	const practice = page.locator('.practice');
	const asked = await practice.locator('.writing').innerText();
	await words.getByRole('searchbox').fill('a');
	await expect(words.getByRole('listitem')).toHaveCount(2); // cat and amazing

	await page.getByRole('radio', { name: 'Hiragana' }).check({ force: true });
	await page.locator('form.glass input[name="kana"]').pressSequentially('shimauma');
	await page.getByRole('textbox', { name: 'Meaning' }).fill('zebra');
	await page.getByRole('combobox', { name: 'Category' }).click();
	await page.getByRole('option', { name: 'Animals' }).click();
	await page.getByRole('button', { name: 'Save word' }).click();

	await expect(page.locator('.newest')).toContainText('zebra');
	await expect(words.locator('.top')).toContainText('4');
	await expect(words.getByRole('listitem')).toHaveCount(3);
	await expect(page.getByRole('button', { name: 'Edit Animals, 4 words' })).toBeVisible();
	// The question that was asked is still there
	await expect(practice.locator('.writing')).toHaveText(asked);
});

test('the plus in the category field adds a category and chooses it', async ({ page }) => {
	const form = page.locator('form.glass');
	await form.getByRole('button', { name: 'Add a category' }).click();
	const modal = page.getByRole('dialog', { name: 'Add a category' });
	await modal.getByRole('textbox', { name: 'Name' }).fill('Songs');
	await modal.getByRole('button', { name: 'Save', exact: true }).click();
	await expect(modal).toHaveCount(0);
	await expect(form.getByRole('combobox', { name: 'Category' })).toContainText('Songs');
});

test('on a phone the button of the categories is only a plus', async ({ page }) => {
	await page.setViewportSize({ width: 320, height: 640 });
	const box = (await page
		.getByRole('button', { name: 'Add Category', exact: true })
		.boundingBox())!;
	expect(box.width).toBeLessThanOrEqual(52);
	expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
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

test('the categories turn by themselves and with their buttons, seven at a time', async ({
	page
}) => {
	await fetch(`${BACKEND}/test/all-categories`);
	await page.reload();
	const block = page.getByRole('region', { name: 'Categories' });
	const first = block.getByRole('button', { name: /^Edit Animals/ });
	await expect(block.getByRole('button', { name: /^Edit/ })).toHaveCount(7);
	await expect(first).toBeVisible();
	await expect(first).toHaveCount(0, { timeout: 6000 });
	await block.getByRole('button', { name: 'Categories before' }).click();
	await expect(first).toBeVisible();
	// It waits while someone points at it
	await page.waitForTimeout(4500);
	await expect(first).toBeVisible();
});

test('settings change how much is shown', async ({ page }) => {
	const dayBlock = page.getByRole('region', { name: 'Word of the day' });
	await expect(dayBlock.getByText(/Next at/)).toBeVisible();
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
	await expect(dayBlock.getByText(/Next at/)).toHaveCount(0);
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

test('the stats card opens over the page, turns its charts and closes', async ({ page }) => {
	const open = page.getByRole('button', { name: 'Stats' });
	await open.click();
	const card = page.getByRole('dialog', { name: 'Your progress' });
	await expect(card).toBeVisible();
	await expect(card.getByRole('heading', { name: '2-day streak' })).toBeVisible();
	await expect(card.getByText('4 of 46')).toBeVisible();
	await expect(card.getByRole('listitem').filter({ hasText: '猫' })).toContainText('ねこ');

	await expect(card.getByRole('img', { name: /^Active on 1 day / })).toBeVisible();
	await card.getByRole('button', { name: 'Next chart' }).click();
	await expect(card.getByRole('img', { name: 'Words at the end of each month' })).toBeVisible();

	await page.keyboard.press('Escape');
	await expect(card).toBeHidden();
	await expect(open).toBeFocused();
	await open.click();
	await card.getByRole('button', { name: 'Close' }).click();
	await expect(card).toBeHidden();
});

for (const width of [320, 768, 1024, 1536]) {
	test(`the stats card has no sideways scroll at ${width}`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		await page.getByRole('button', { name: 'Stats' }).click();
		const extra = await page
			.locator('dialog .card')
			.evaluate((card) => card.scrollWidth - card.clientWidth);
		expect(extra).toBe(0);
	});
}

for (const [width, height] of [
	[320, 568],
	[375, 800],
	[768, 1024],
	[1024, 700],
	[1280, 720],
	[1920, 911],
	[2308, 937]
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
		// In parts of 18, 69 and 18
		expect(Math.abs(all - Math.min(Math.max(1200, width * 0.8), 1800))).toBeLessThan(1);
		expect(words.width / all).toBeCloseTo(18 / 105, 2);
		expect(Math.abs(words.width - practice.width)).toBeLessThan(1);
		// The paper is always whole in the window. A high window shows the last row too.
		expect(add.y + add.height).toBeLessThanOrEqual(height);
		if (height >= 800) expect(categories.y + categories.height).toBeLessThanOrEqual(height);
	});
}

for (const [width, height] of [
	[1440, 639],
	[1536, 639],
	[1536, 733],
	[1920, 911],
	[2308, 937]
]) {
	test(`Home needs no scrolling at ${width} by ${height}`, async ({ page }) => {
		await fetch(`${BACKEND}/test/all-categories`);
		await page.setViewportSize({ width, height });
		await page.reload();
		await expect(page.getByRole('button', { name: /^Edit Communication/ })).toBeVisible();
		expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(height);
	});
}

for (const [writing, chosen] of [
	['Kanji', '鳥'],
	['Hiragana', 'とり'],
	['Katakana', 'トリ']
]) {
	test(`a word from the landing page arrives in ${writing}`, async ({ page }) => {
		await fetch(`${BACKEND}/test/new-user`);
		await page.goto('/');
		await page.waitForLoadState('networkidle');
		await page.getByRole('radio', { name: writing, exact: true }).check({ force: true });
		const box = page.getByRole('textbox', { name: 'A word in kana' });
		await box.fill('');
		await box.pressSequentially('tori');
		await page.getByRole('link', { name: 'Start with this word' }).click();
		await expect(page).toHaveURL('/home');
		const picked = page.locator('.choices button[aria-pressed="true"]');
		await expect(picked).toContainText(chosen);
		await expect(page.getByRole('radio', { name: writing, exact: true })).toBeChecked();
		// The tutorial does not get in the way of their own word
		await expect(page.getByRole('dialog')).toHaveCount(0);
	});
}

for (const [width, height] of [
	[320, 568],
	[375, 553],
	[390, 664],
	[768, 1024]
]) {
	test(`the add-word card slides down and fits ${width} by ${height}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		const sound = page.getByRole('textbox', { name: 'How it sounds' });
		await expect(sound).toBeHidden();
		await page.getByRole('button', { name: 'Add a word' }).click();
		await expect(sound).toBeVisible();
		const card = page.locator('form.glass');
		await expect
			.poll(() => card.evaluate((form) => Math.round(form.getBoundingClientRect().bottom)))
			.toBeLessThanOrEqual(height);
		await page.getByRole('button', { name: 'Close' }).click();
		await expect(sound).toBeHidden();
	});
}

for (const [width, height] of [
	[390, 844],
	[1536, 639]
] as const) {
	test(`the categories open in the middle of the screen at ${width} wide`, async ({ page }) => {
		const field = page.getByRole('combobox', { name: 'Category' });
		const list = page.getByRole('listbox', { name: 'Category' });

		await page.setViewportSize({ width, height });
		if (width < 1024) await page.getByRole('button', { name: 'Add a word' }).click();
		await field.click();
		const picker = (await page.locator('.menu-panel').boundingBox())!;
		expect(picker.x + picker.width / 2).toBeCloseTo(width / 2, 0);
		expect(picker.y + picker.height / 2).toBeCloseTo(height / 2, 0);
		await page.getByRole('button', { name: 'Close the list' }).click();
		await expect(list).toBeHidden();
		await field.click();
		// A tap beside it only closes the list
		await page.mouse.click(width / 2, 10);
		await expect(list).toBeHidden();
		await expect(page.getByRole('textbox', { name: 'Meaning' })).toBeVisible();
	});
}

test('the category picker shows five rows, and scrolls when there are more', async ({ page }) => {
	const list = page.getByRole('listbox', { name: 'Category' });
	const rows = () =>
		list.evaluate(
			(list) => list.clientHeight / (list.firstElementChild as HTMLElement).offsetHeight
		);
	const scrolls = () => list.evaluate((list) => list.scrollHeight > list.clientHeight + 1);

	for (const [more, scrolling] of [
		[4, false], // 20 in all, five rows of four
		[5, true]
	] as const) {
		await fetch(`${BACKEND}/test/all-categories?more=${more}`);
		await page.reload();
		await page.getByRole('combobox', { name: 'Category' }).click();
		expect(await scrolls()).toBe(scrolling);
		expect(await rows()).toBeGreaterThan(4.9);
		expect(await rows()).toBeLessThan(6);
	}
	await page.getByRole('option', { name: 'Extra 5' }).click();
	await expect(page.getByRole('combobox', { name: 'Category' })).toHaveText('Extra 5');
});

// Every box has one space: over and under its red line and between its parts. What is left over goes to
// what the box holds. The two boxes in the last row also have their lines at the same height.
for (const [width, height] of [
	[375, 780],
	[820, 1180],
	[1459, 768],
	[1920, 855],
	[2308, 1400]
] as const) {
	test(`the boxes on Home have equal spaces at ${width} by ${height}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		const measure = (box: string, parts: string[]) =>
			page.evaluate(
				([box, parts]) => {
					const place = (part: string) =>
						document.querySelector(`${box} ${part}`)!.getBoundingClientRect();
					const top = document.querySelector(`${box} .box-top`)!;
					const spaces = [parseFloat(getComputedStyle(top).paddingBottom)];
					let last = top.getBoundingClientRect().bottom;
					for (const part of parts) {
						spaces.push(place(part).top - last);
						last = place(part).bottom;
					}
					return { line: top.getBoundingClientRect().bottom, spaces };
				},
				[box, parts] as const
			);

		const newest = await measure('.newest', ['ul']);
		const categories = await measure('.categories', ['li']);
		const day = await measure('.day', ['.scroll', '.next']);
		const practice = await measure('.practice', ['.asked']);
		for (const { spaces } of [newest, categories, day, practice])
			expect(Math.max(...spaces) - Math.min(...spaces)).toBeLessThan(1);
		if (width >= 1400) expect(Math.abs(categories.line - newest.line)).toBeLessThan(1);
	});
}
