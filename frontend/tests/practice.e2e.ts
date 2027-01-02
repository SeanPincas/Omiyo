import { expect, test, type Page } from '@playwright/test';
import { kanaToRomaji } from '../src/lib/japanese/kana.ts';
import { addedWords } from '../src/lib/features/practice/play/addedWords.ts';
import { signIn } from './support/fakeClerk.ts';

const BACKEND = 'http://localhost:4174';

test.beforeEach(async ({ page, context, baseURL }) => {
	await fetch(`${BACKEND}/test/fail-with`);
	await signIn(context, baseURL!, 'user_test');
	await fetch(`${BACKEND}/test/much-practice`);
	await page.goto('/practice');
	await page.waitForLoadState('networkidle');
});

test('the box shows the numbers of the account', async ({ page }) => {
	await expect(page.getByText('71%')).toBeVisible();
	await expect(page.getByRole('img', { name: 'Hiragana: 32 letters mastered' })).toBeVisible();
	await expect(page.getByText('23 not practiced yet')).toBeVisible();
	const best = page.getByRole('row', { name: /^Karuta/ });
	await expect(best.getByRole('img', { name: 'Rank S' })).toBeVisible();
	await expect(best).toContainText('Animals');
	await expect(page.getByRole('row', { name: /^Odd one out/ })).toContainText('Not played yet');
});

test('mastery and the games take turns by themselves, but not while someone looks', async ({
	page
}) => {
	const mastery = page.getByRole('button', { name: 'Mastery' });
	const games = page.getByRole('button', { name: 'Your games' });
	await expect(mastery).toHaveAttribute('aria-current', 'true');
	await expect(games).toHaveAttribute('aria-current', 'true', { timeout: 11_000 });
	await expect(page.getByText('78%')).toBeVisible();

	await page.getByText('78%').hover();
	await page.waitForTimeout(9000);
	await expect(games).toHaveAttribute('aria-current', 'true');

	await mastery.click();
	await expect(page.getByText('71%')).toBeVisible();
	await expect(page.getByText('78%')).toBeHidden();
});

test('only the X and Escape close a game', async ({ page }) => {
	await page.getByRole('button', { name: /Karuta.*Play/s }).click();
	const game = page.getByRole('dialog', { name: 'Karuta' });
	await expect(game).toBeVisible();
	await page.mouse.click(4, 4);
	await expect(game).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(game).toBeHidden();

	await page.getByRole('button', { name: /Karuta.*Play/s }).click();
	await game.getByRole('button', { name: 'Close' }).click();
	await expect(game).toBeHidden();
});

for (const [width, height] of [
	[1280, 720],
	[1366, 641],
	[1536, 639],
	[1920, 855],
	[2560, 1315]
]) {
	test(`home, words and practice are one screen at ${width}x${height}`, async ({ page }) => {
		await page.setViewportSize({ width, height });
		await fetch(`${BACKEND}/test/many-words`);
		for (const address of ['/home', '/words', '/practice']) {
			await page.goto(address);
			await page.waitForLoadState('networkidle');
			const over = await page.evaluate(() => {
				const all = document.documentElement;
				return [all.scrollHeight - all.clientHeight, all.scrollWidth - all.clientWidth];
			});
			expect(over, address).toEqual([0, 0]);
		}
	});
}

for (const width of [320, 390, 820]) {
	test(`practice fits ${width}px without scrolling sideways`, async ({ page }) => {
		await page.setViewportSize({ width, height: 800 });
		expect(
			await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			)
		).toBe(0);
	});
}

/** Taps cards until the game is over: "110" is right, right, wrong */
async function play(page: Page, turns: string) {
	const clue = page.locator('.clue small');
	const cards = page.locator('.mat button:enabled');
	for (const turn of turns) {
		const sound = (await clue.last().textContent())!;
		const written = (await cards.allTextContents()).map((text) => text.trim());
		const place = written.findIndex((text) => (kanaToRomaji(text) === sound) === (turn === '1'));
		await page.locator('.mat').getByRole('button', { name: written[place], exact: true }).click();
		// The cue is over when the card can be found again, or the next word is asked
		await page.waitForTimeout(3300);
	}
}

const openKaruta = (page: Page) => page.getByRole('button', { name: /Karuta.*Play/s }).click();

test('a game of Karuta can be won, is saved, and its new words are kept', async ({ page }) => {
	test.setTimeout(60_000);
	await openKaruta(page);
	const game = page.getByRole('dialog', { name: 'Karuta' });
	await expect(game.getByRole('button', { name: 'Calm' })).toHaveAttribute('aria-pressed', 'true');
	await game.getByRole('button', { name: 'Start' }).click();
	await expect(page.locator('.mat button')).toHaveCount(8);
	await play(page, '10111');

	await expect(game.getByRole('heading', { name: 'You won' })).toBeVisible();
	await expect(game.getByText('4 of 5 turns were right.')).toBeVisible();
	await expect(game.getByText('Rank A')).toBeVisible();
	const saved = async (path: string) =>
		(
			(await (await fetch(`${BACKEND}/test/saved`)).json()) as {
				path: string;
				body: Record<string, unknown>;
			}[]
		).filter((request) => request.path === path);
	const [sent] = await saved('/practice/games');
	expect(sent.body).toMatchObject({ game: 'karuta', form: 'hiragana', intensity: 'calm' });
	const answers = sent.body.answers as { entry_id?: number; is_right: boolean }[];
	expect(answers.map(({ is_right }) => is_right)).toEqual([true, false, true, true, true]);
	// All three saved words were asked, so Omiyo added two
	expect(answers.filter(({ entry_id }) => entry_id)).toHaveLength(3);

	await game.getByRole('button', { name: '2 new words' }).click();
	const words = page.getByRole('dialog', { name: 'Keep any new words?' });
	await words.locator('.cards button').first().click();
	await words.getByRole('button', { name: 'Keep 1 to learn' }).click();
	await expect(words).toBeHidden();
	expect(await saved('/to-learn')).toHaveLength(1);

	await game.getByRole('button', { name: 'Play again' }).click();
	await expect(game.getByRole('button', { name: 'Start' })).toBeVisible();
	await expect(game.getByRole('heading', { name: 'You won' })).toBeHidden();
});

test('the third mistake ends a game of Karuta', async ({ page }) => {
	await openKaruta(page);
	await page.getByRole('button', { name: 'Start' }).click();
	await play(page, '000');
	await expect(page.getByRole('heading', { name: 'You failed' })).toBeVisible();
	await expect(page.getByText('Rank E')).toBeVisible();
});

test('in the middle of a game, Stop and Escape ask first', async ({ page }) => {
	await openKaruta(page);
	const game = page.getByRole('dialog', { name: 'Karuta' });
	await game.getByRole('button', { name: 'Start' }).click();
	const question = page.getByRole('dialog', { name: 'Stop this game?' });

	await page.keyboard.press('Escape');
	await question.getByRole('button', { name: 'Keep playing' }).click();
	await expect(question).toBeHidden();
	await expect(page.locator('.mat')).toBeVisible();

	await game.getByRole('button', { name: 'Stop', exact: true }).click();
	await question.getByRole('button', { name: 'Stop', exact: true }).click();
	await expect(game.getByRole('button', { name: 'Start' })).toBeVisible();
});

test('what was played last is chosen again', async ({ page }) => {
	await openKaruta(page);
	await page.getByRole('button', { name: 'Kanji', exact: true }).click();
	await page.getByRole('button', { name: 'Intense' }).click();
	await page.reload();
	await page.waitForLoadState('networkidle');
	await openKaruta(page);
	for (const name of ['Kanji', 'Intense'])
		await expect(
			page.getByRole('button', { name: new RegExp(`${name}$|^${name} \\d`) })
		).toHaveAttribute('aria-pressed', 'true');
	await page.getByRole('button', { name: 'Start' }).click();
	await expect(page.locator('.mat button')).toHaveCount(12);
	await expect(page.locator('.clue .kana, .clue span')).toBeVisible();
});

// Omiyo's words, and the only word of the test account that is not one of them
const kanaOf = new Map([
	...addedWords.map(({ meaning, kana }) => [meaning, kana] as const),
	['amazing', 'すごい']
]);
/** Only the lid in front can be opened */
async function openPairs(page: Page) {
	await page.getByRole('button', { name: 'Matching pairs', exact: true }).click();
	await page.getByRole('button', { name: /Matching pairs.*Play/s }).click();
}

/** Turns over a closed meaning each time, and taps its card or another one: "110" is right, right, wrong */
async function playPairs(page: Page, turns: string) {
	const meanings = page.getByRole('group', { name: 'Meanings' });
	const cards = page.getByRole('group', { name: 'Japanese' }).getByRole('button');
	for (const turn of turns) {
		await meanings
			.getByRole('button', { name: /^Closed card/, disabled: false })
			.first()
			.click();
		const meaning = (await meanings.locator('.chosen .front').textContent())!;
		const written = await cards.evaluateAll((all) =>
			all.filter((card) => !(card as HTMLButtonElement).disabled).map((card) => card.ariaLabel!)
		);
		const isPair = (word: string) => kanaOf.get(meaning) === word;
		await cards
			.and(
				page.getByLabel(
					written.find((word) => isPair(word) === (turn === '1'))!,
					{ exact: true }
				)
			)
			.click();
		await page.waitForTimeout(3300);
	}
}

test('a game of Matching pairs can be won with a mistake, and is saved', async ({ page }) => {
	test.setTimeout(60_000);
	await openPairs(page);
	const game = page.getByRole('dialog', { name: 'Matching pairs' });
	await game.getByRole('button', { name: 'Start' }).click();
	await expect(game.getByRole('button', { name: /^Closed card/ })).toHaveCount(5);
	await playPairs(page, '10111');

	await expect(game.getByRole('heading', { name: 'You won' })).toBeVisible();
	await expect(game.getByText('Rank A')).toBeVisible();
	const sent = (await (await fetch(`${BACKEND}/test/saved`)).json()) as {
		path: string;
		body: { game: string; answers: { is_right: boolean }[] };
	}[];
	const { body } = sent.find(({ path }) => path === '/practice/games')!;
	expect(body.game).toBe('pairs');
	expect(body.answers.map(({ is_right }) => is_right)).toEqual([true, false, true, true, true]);
});

test('the third mistake ends a game of Matching pairs', async ({ page }) => {
	await openPairs(page);
	await page.getByRole('button', { name: 'Start' }).click();
	await playPairs(page, '000');
	await expect(page.getByRole('heading', { name: 'You failed' })).toBeVisible();
});

test('Matching pairs has as many cards on each side as turns', async ({ page }) => {
	for (const [name, count] of [
		['Steady', 7],
		['Intense', 10]
	] as const) {
		await page.goto('/practice');
		await page.waitForLoadState('networkidle');
		await openPairs(page);
		await page.getByRole('button', { name }).click();
		await page.getByRole('button', { name: 'Start' }).click();
		for (const side of ['Japanese', 'Meanings'])
			await expect(page.getByRole('group', { name: side }).getByRole('button')).toHaveCount(count);
	}
});

test('a Japanese card asks for a meaning first, and costs nothing', async ({ page }) => {
	await openPairs(page);
	await page.getByRole('button', { name: 'Start' }).click();
	const game = page.getByRole('dialog', { name: 'Matching pairs' });
	await game.getByRole('group', { name: 'Japanese' }).getByRole('button').first().click();
	await expect(game.getByText('Turn over a meaning first.')).toBeAttached();
	await expect(game.getByRole('button', { name: /^Closed card/ })).toHaveCount(5);
	await expect(game.getByText('These two are not a pair.')).not.toBeAttached();
});

/** Taps the lantern that does not belong, or one that does: "110" is right, right, wrong */
async function playLanterns(page: Page, turns: string) {
	const lanterns = page.getByRole('group', { name: 'Lanterns' }).last().getByRole('button');
	for (const turn of turns) {
		await expect(page.getByText('Which one does not belong?')).toBeVisible();
		const written = await lanterns.evaluateAll((all) =>
			all.map((lantern) => lantern.ariaLabel!.split(' ')[0])
		);
		const kinds = written.map((word) => addedWords.find(({ kana }) => kana === word)?.category);
		// A word of the test account that is not in the list is the only one without a category
		const odd = kinds.findIndex((kind) => kinds.filter((other) => other === kind).length === 1);
		await lanterns.nth(turn === '1' ? odd : (odd + 1) % 4).click();
		await expect(page.getByText('The others belong to').first()).toBeVisible();
		await page.waitForTimeout(4700);
	}
}

async function openLanterns(page: Page) {
	await page.getByRole('button', { name: 'Odd one out', exact: true }).click();
	await page.getByRole('button', { name: /Odd one out.*Play/s }).click();
}

test('a game of Odd one out can be won with a mistake, and is saved', async ({ page }) => {
	test.setTimeout(60_000);
	await openLanterns(page);
	const game = page.getByRole('dialog', { name: 'Odd one out' });
	await expect(game.getByText('Words from')).toBeHidden();
	await game.getByRole('button', { name: 'Start' }).click();
	await playLanterns(page, '10111');

	await expect(game.getByRole('heading', { name: 'You won' })).toBeVisible();
	const sent = (await (await fetch(`${BACKEND}/test/saved`)).json()) as {
		path: string;
		body: { game: string; category_id?: number; answers: { is_right: boolean }[] };
	}[];
	const { body } = sent.find(({ path }) => path === '/practice/games')!;
	expect(body.game).toBe('odd');
	expect(body.category_id ?? null).toBeNull();
	expect(body.answers.map(({ is_right }) => is_right)).toEqual([true, false, true, true, true]);
});

test('the third mistake ends a game of Odd one out', async ({ page }) => {
	test.setTimeout(60_000);
	await openLanterns(page);
	await page.getByRole('button', { name: 'Start' }).click();
	await playLanterns(page, '000');
	await expect(page.getByRole('heading', { name: 'You failed' })).toBeVisible();
});
