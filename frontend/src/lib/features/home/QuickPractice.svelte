<!-- One small question about the user's own words, and what they practiced lately. -->
<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import MoreLink from '#lib/components/ui/MoreLink.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import { kanaOf, writingOf } from '#lib/features/words/wordText.ts';
	import type { Progress, Word } from '#lib/types/backend.ts';
	import { dayName } from './dayName.ts';
	import { questionFor } from './practiceQuestion.ts';

	let { words, progress }: { words: Word[]; progress: Progress } = $props();

	let turn = $state(0);
	let answer = $state<string>();
	const question = $derived(questionFor(words, progress.today, turn));
	const word = $derived(question?.word);
	const most = $derived(Math.max(...progress.practice_days.map(({ count }) => count), 1));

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
		<p role="status">
			{#if !answer}What does this mean?
			{:else if answer === word.meaning}Yes, that is it.
			{:else}It means {word.meaning}.{/if}
		</p>
		<div class="question">
			<div class="word" style:--letters={writingOf(word).length}>
				<span class="writing" lang="ja">{writingOf(word)}</span>
				<Reading of={kanaOf(word)} soundOnly={!word.kanji} />
			</div>
			<div class="choices">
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
		--word: calc(122 * var(--u, 1px));

		display: grid;
		grid-template-columns: var(--word) minmax(0, 1fr);
		gap: var(--space-4);
		align-items: center;
		margin: calc(4 * var(--u, 1px)) 0 calc(8 * var(--u, 1px));
	}

	/* The three answers need the room more than the word does */
	@container (max-width: 270px) {
		.question {
			--word: calc(82 * var(--u, 1px));

			gap: 10px;
		}
	}

	.word {
		display: grid;
		justify-items: center;
		font-size: calc(18 * var(--u, 1px));
		line-height: 1.3;
		text-align: center;
	}

	.writing {
		display: grid;
		align-items: center;
		height: min(var(--word), calc(104 * var(--u, 1px)));
		font-size: min(calc(104 * var(--u, 1px)), var(--word) / var(--letters));
		font-weight: 300;
		line-height: 1.05;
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
</style>
