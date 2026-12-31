<!-- The words for later. Each can be added to the journal, or taken off the list. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import { AddIcon, CloseIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import { toast } from '#lib/components/ui/toast.svelte.ts';
	import { kanaOf, writingOf } from '#lib/features/words/wordText.ts';
	import type { ToLearnWord } from '#lib/types/backend.ts';

	let { words, onadd }: { words: ToLearnWord[]; onadd: (word: ToLearnWord) => void } = $props();
</script>

<ul>
	{#each words as word (word.id)}
		<li class={[!word.kanji && 'no-kanji']} style:--letters={writingOf(word).length}>
			<span class="writing"><Japanese text={writingOf(word)} /></span>
			<div class="about">
				<p class="meaning">{word.meaning}</p>
				<Reading of={kanaOf(word)} soundOnly={!word.kanji} />
			</div>
			<button
				type="button"
				class="add"
				aria-label="Add {word.meaning} to your words"
				title="Add to your words"
				onclick={() => onadd(word)}
			>
				<Icon icon={AddIcon} size={22} />
			</button>
			<form
				method="POST"
				action="?/removeToLearn"
				{@attach enhance(() => async ({ result, update }) => {
					if (result.type === 'success') toast.show('Removed', 'normal');
					else toast.show('The word was not removed. Please try again.', 'problem');
					await update({ reset: false });
				})}
			>
				<input type="hidden" name="id" value={word.id} />
				<button class="remove" aria-label="Remove {word.meaning}" title="Remove">
					<Icon icon={CloseIcon} size={20} />
				</button>
			</form>
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		--writing: clamp(72px, 24vw, 104px);

		display: grid;
		grid-template-columns: var(--writing) minmax(0, 1fr) auto auto;
		align-items: center;
		column-gap: 10px;
		min-height: 72px;
		padding: 8px 0;
		border-bottom: 1px solid var(--color-line);
	}

	.writing {
		font-size: clamp(17px, var(--writing) / var(--letters), 34px);
		font-weight: 300;
		line-height: 1.15;
		overflow-wrap: anywhere;
	}

	.about {
		overflow-wrap: anywhere;

		> :global(.reading) {
			justify-content: flex-start;
		}
	}

	.meaning {
		font-size: 18px;
		line-height: 1.3;
	}

	button {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: var(--radius);
		background: none;
		cursor: pointer;

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 1px;
		}
	}

	.add {
		border: 1px solid var(--color-practice-edge);
		background-color: var(--color-sheet);
		color: var(--color-sun-red);

		&:hover {
			background-color: var(--color-sun-red);
			color: var(--color-on-sun-red);
		}
	}

	.remove {
		color: var(--color-faded-ink);

		&:hover {
			color: var(--color-sun-red-dark);
		}
	}
</style>
