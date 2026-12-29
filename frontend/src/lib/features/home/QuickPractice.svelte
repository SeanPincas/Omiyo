<!-- One small question about the user's own words, written on a paper lantern, and what they practiced lately. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import MoreLink from '#lib/components/ui/MoreLink.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import { kanaOf, writingOf } from '#lib/features/words/wordText.ts';
	import type { Progress, Word } from '#lib/types/backend.ts';
	import { dayName } from './dayName.ts';
	import PaperLantern from './PaperLantern.svelte';
	import { questionFor } from './practiceQuestion.ts';

	let { words, progress }: { words: Word[]; progress: Progress } = $props();

	let turn = $state(0);
	let answer = $state<string>();
	const question = $derived(questionFor(words, progress.today, turn));
	const word = $derived(question?.word);
	const most = $derived(Math.max(...progress.practice_days.map(({ count }) => count), 1));

	/** Up to three characters are in one row on the lantern. A longer word takes two rows. */
	const lettersPerRow = (writing: string) =>
		writing.length > 3 ? Math.ceil(writing.length / 2) : writing.length;

	async function pick(choice: string) {
		if (answer || !question) return;
		answer = choice;
		// Only that the word was practiced is saved, not whether the answer was right
		await fetch(resolve('/(app)/practice/done'), {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ wordId: question.word.id })
		}).catch(() => undefined);
		await invalidateAll();
	}

	function next() {
		answer = undefined;
		turn += 1;
	}
</script>

<section aria-labelledby="practice-title">
	<div class="top">
		<h2 id="practice-title">Practice</h2>
		{#if answer}<MoreLink onclick={next}>Next word</MoreLink>{/if}
	</div>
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
				<Reading of={kanaOf(word)} soundOnly={!word.kanji} />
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
	<MoreLink href={resolve('/(app)/practice')}>Open practice</MoreLink>
</section>

<style>
	section {
		container-type: inline-size;
	}

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 32px;
	}

	.question {
		--lantern: min(calc(132 * var(--u, 1px)), 46cqi);

		display: grid;
		grid-template-columns: var(--lantern) minmax(0, 1fr);
		gap: var(--space-4);
		align-items: center;
		margin: calc(4 * var(--u, 1px)) 0 calc(8 * var(--u, 1px));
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

		:global(.reading) {
			justify-content: start;
		}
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
		.question {
			--lantern: calc(84 * var(--u, 1px));

			gap: var(--space-2);
		}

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
</style>
