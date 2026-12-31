<!-- The words on phones: cards, two in a row. A longer word has a row of its own, so it stays large. A tap
	opens the word, and the button in the corner its note and example. -->
<script lang="ts">
	import { NoteIcon } from '#lib/components/ui/appIcons.ts';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import type { Category, Word } from '#lib/types/backend.ts';
	import { dayAdded } from '../wordGroups.ts';
	import { hasNotes, isLong, kanaOf, writingOf } from '../wordText.ts';

	interface Props {
		words: Word[];
		categories: Category[];
		/** The day where the user is, such as 2026-12-29 */
		today: string;
		timeZone: string;
		onopen: (word: Word) => void;
		onnotes: (word: Word) => void;
	}

	let { words, categories, today, timeZone, onopen, onnotes }: Props = $props();

	const categoryOf = $derived(new Map(categories.map((category) => [category.id, category])));
</script>

<ul>
	{#each words as word (word.id)}
		{@const category = categoryOf.get(word.category_id)}
		<li
			class={[isLong(word) && 'long', !word.kanji && 'no-kanji']}
			style:--letters={writingOf(word).length}
		>
			{#if category}
				<span class="category" role="img" aria-label={category.name}>
					<Icon icon={categoryIcon(category.icon)} size={20} />
				</span>
			{/if}
			<span class="writing"><Japanese text={writingOf(word)} /></span>
			<Reading of={kanaOf(word)} soundOnly={!word.kanji} />
			<!-- Covers its whole card -->
			<button type="button" class="open meaning" onclick={() => onopen(word)}>
				{word.meaning}
			</button>
			<span class="added">{dayAdded(word, today, timeZone)}</span>
			<button
				type="button"
				class={['notes', !hasNotes(word) && 'blank']}
				aria-label="Notes and examples of {word.meaning}"
				onclick={() => onnotes(word)}
			>
				<Icon icon={NoteIcon} size={20} />
			</button>
		</li>
	{/each}
</ul>

<style>
	ul {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-auto-flow: dense; /* A short word fills the place beside another short one */
		gap: var(--page-gap, 8px);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		container-type: inline-size;
		display: grid;
		align-content: start;
		justify-items: center;
		padding: 36px 10px 13px;
		border: 1px solid #fff;
		border-radius: var(--radius-large);
		background-color: rgb(from var(--color-sheet) r g b / 84%);
		box-shadow: 0 4px 14px rgb(36 35 33 / 7%);
		text-align: center;
		overflow-wrap: anywhere;
	}

	.long {
		grid-column: 1 / -1;
	}

	/* As large as the card allows. A very long one takes two lines. */
	.writing {
		font-size: clamp(30px, 96cqi / var(--letters), 52px);
		font-weight: 300;
		line-height: 1.2;
	}

	.open {
		max-width: 100%;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-size: 19px;
		font-weight: 600;
		line-height: 1.25;
		cursor: pointer;

		&::after {
			content: '';
			position: absolute;
			inset: 0;
			border-radius: inherit;
		}

		&:focus-visible {
			outline: none;

			&::after {
				border-radius: var(--radius-large);
				outline: 2px solid var(--color-sun-red);
			}
		}
	}

	.added,
	.category {
		color: var(--color-faded-ink);
		font-size: 15px;
	}

	.category {
		position: absolute;
		top: 12px;
		left: 12px;
	}

	.notes {
		position: absolute;
		z-index: 1; /* Over the button of the card */
		top: 0;
		right: 0;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: var(--radius-large);
		background: none;
		color: var(--color-sun-red);
		cursor: pointer;

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: -3px;
		}
	}

	/* Nothing written yet */
	.blank {
		color: var(--color-field-line);
	}
</style>
