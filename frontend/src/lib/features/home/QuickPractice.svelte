<!-- One small question about the user's own words, written on a paper lantern, and what they practiced lately. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { onMount } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import MoreLink from '#lib/components/ui/MoreLink.svelte';
	import { kanaOf, writingOf } from '#lib/features/words/wordText.ts';
	import type { Progress, Word } from '#lib/types/backend.ts';
	import BigReading from './BigReading.svelte';
	import DayDots from './DayDots.svelte';
	import { dayName } from './dayName.ts';
	import { HomePractice } from './homePractice.svelte.ts';
	import PaperLantern from './PaperLantern.svelte';

	interface Props {
		words: Word[];
		progress: Progress;
		timeZone: string;
		/** How many questions come by themselves in a day */
		perDay: number;
	}

	let { words, progress, timeZone, perDay }: Props = $props();

	const practice = new HomePractice(() => ({ words, timeZone, perDay }));
	const question = $derived(practice.question);
	const answer = $derived(practice.answer);
	const word = $derived(question?.word);
	const most = $derived(Math.max(...progress.practice_days.map(({ count }) => count), 1));

	/** Up to three characters are in one row on the lantern. A longer word takes two rows. */
	const lettersPerRow = (writing: string) =>
		writing.length > 3 ? Math.ceil(writing.length / 2) : writing.length;

	onMount(() => {
		practice.recall();
		const timer = setInterval(() => practice.tick(), 30_000);
		return () => clearInterval(timer);
	});

	async function pick(choice: string) {
		if (answer || !question) return;
		const wordId = question.word.id;
		practice.choose(choice);
		// Only that the word was practiced is saved, not whether the answer was right
		await fetch(resolve('/(app)/practice/done'), {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ wordId })
		}).catch(() => undefined);
		await invalidateAll();
	}
</script>

<section aria-labelledby="practice-title">
	<h2 id="practice-title">Practice</h2>
	{#if question && word}
		<p class="asked" role="status">
			{#if !answer}What does this mean?
			{:else if answer === word.meaning}Yes, that is it.
			{:else}It means {word.meaning}.{/if}
		</p>
		<div class="question">
			<div class="lantern">
				<PaperLantern lit written={word.id}>
					<span class="writing" lang="ja" style:--letters={lettersPerRow(writingOf(word))}>
						<Japanese text={writingOf(word)} />
					</span>
				</PaperLantern>
			</div>
			<div class="choices">
				<BigReading kana={kanaOf(word)} soundOnly={!word.kanji} />
				{#each question.choices as choice (choice)}
					<button
						type="button"
						class={{ right: answer && choice === word.meaning, picked: choice === answer }}
						disabled={!!answer}
						onclick={() => pick(choice)}
					>
						{choice}
					</button>
				{/each}
			</div>
		</div>
		<DayDots {perDay} place={practice.place} nextAt={practice.nextAt} marks={practice.marks} />
	{:else}
		<p class="empty">Save three words, and you can practice them here.</p>
	{/if}

	{#if progress.practice_days.length}
		<ul>
			{#each progress.practice_days as { day, count } (day)}
				<li>
					{dayName(day, progress.today)}
					<i style:width="{(count / most) * 100}%"></i>
					<span>{count} {count === 1 ? 'word' : 'words'}</span>
				</li>
			{/each}
		</ul>
	{/if}
	<div class={['links', { answered: answer }]}>
		<MoreLink href={resolve('/(app)/practice')}>Open practice</MoreLink>
		{#if answer}<MoreLink onclick={() => practice.next()}>Next word</MoreLink>{/if}
	</div>
</section>

<style>
	section {
		container-type: inline-size;
	}

	h2,
	.asked {
		text-align: center;
	}

	.question {
		--lantern: min(calc(132 * var(--u, 1px)), 43cqi);
		--between: 14px;
		--beside: calc((100cqi - var(--lantern) - var(--between)) * 0.95);
		--most: calc(36 * var(--u, 1px));

		display: grid;
		grid-template-columns: var(--lantern) minmax(0, 1fr);
		gap: var(--between);
		align-items: center;
		margin: calc(4 * var(--u, 1px)) 0 calc(8 * var(--u, 1px));
	}

	.links {
		display: flex;
		justify-content: space-between;

		/* Room for both in a narrow column */
		&.answered :global(svg) {
			display: none;
		}
	}

	/* As large as the paper between the posts allows */
	.writing {
		width: calc(var(--letters) * 1em);
		font-size: min(40cqi, 60cqi / var(--letters));
		font-weight: 300;
		line-height: 1.1;
		word-break: break-all;
	}

	.choices {
		display: grid;
		gap: calc(6 * var(--u, 1px));
	}

	button {
		min-height: calc(32 * var(--u, 1px));
		padding: 3px 12px;
		border: 1px solid var(--color-ink);
		border-radius: var(--radius);
		background: none;
		color: inherit;
		font: inherit;
		font-size: max(15px, calc(16 * var(--u, 1px)));
		line-height: 1.2;
		text-align: left;
		overflow-wrap: anywhere;
		cursor: pointer;

		&:hover:enabled {
			background-color: var(--color-selected);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}

		&:disabled {
			border-color: var(--color-tile-line);
			color: var(--color-faded-ink);
			cursor: default;
		}

		&.picked {
			border-color: var(--color-sun-red);
			color: var(--color-sun-red-dark);
		}

		&.right {
			border-color: var(--color-ink);
			background-color: var(--color-ink);
			color: var(--color-on-ink);
		}
	}

	.empty {
		margin: var(--space-2) 0 var(--space-3);
		color: var(--color-faded-ink);
	}

	ul {
		margin: 0 0 calc(2 * var(--u, 1px));
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 4.7em minmax(0, 1fr) auto;
		align-items: center;
		gap: 10px;
		min-height: calc(27 * var(--u, 1px));
		font-size: max(15px, calc(16 * var(--u, 1px)));

		span {
			color: var(--color-faded-ink);
		}
	}

	i {
		height: 7px;
		border-radius: 7px;
		background-color: var(--color-ink);
	}

	/* A narrow column: smaller word, and the days without their lines */
	@container (max-width: 210px) {
		.asked,
		.choices {
			font-size: 15px;
			letter-spacing: -0.01em;
		}

		button {
			min-height: calc(30 * var(--u, 1px));
			padding-inline: 8px;
			font-size: 15px;
		}

		li {
			grid-template-columns: 1fr auto;
			font-size: 15px;
		}

		i {
			display: none;
		}
	}

	/* Phones and tablets: the days are in Stats too */
	@media (max-width: 1023px) {
		ul {
			display: none;
		}
	}

	/* Phones: a card of half the width, with the answers under the lantern */
	@media (max-width: 767px) {
		.asked {
			font-size: 15px;
			line-height: 1.25;
			letter-spacing: -0.02em;
		}

		.question {
			--lantern: 58px;
			--between: 8px;
			--wrap: wrap;

			row-gap: 5px;
		}

		.choices {
			display: contents;
		}

		button {
			grid-column: 1 / -1;
		}

		.links {
			justify-content: center;
			font-size: 15px;
			white-space: nowrap;

			&.answered :global(a) {
				display: none;
			}
		}
	}

	/* A low window: the days are in Stats too, so here the question gets the room */
	@media (min-width: 1400px) and (max-height: 720px) {
		.question {
			--lantern: 88px;
			--most-stacked: 17px;
			--row-height: 1.15;

			margin: 0 0 3px;
		}

		.choices {
			gap: 3px;
		}

		button {
			min-height: 24px;
			padding-block: 1px;
		}

		.links :global(.more) {
			min-height: 23px;
		}

		ul {
			display: none;
		}
	}
</style>
