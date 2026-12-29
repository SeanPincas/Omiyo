<!-- The words under their headings, as a list or as a grid of practice paper. -->
<script lang="ts">
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import type { Category, Preferences, Word } from '#lib/types/backend.ts';
	import type { WordGroup } from '../wordGroups.ts';
	import { kanaOf, writingOf } from '../wordText.ts';

	interface Props {
		groups: WordGroup[];
		categories: Category[];
		view: Preferences['words_view'];
		onopen: (word: Word) => void;
	}

	let { groups, categories, view, onopen }: Props = $props();

	const categoryOf = $derived(new Map(categories.map((category) => [category.id, category])));
</script>

{#each groups as group, place (place)}
	<section aria-labelledby="group-{place}">
		<h2 id="group-{place}">{group.name}</h2>
		<ul class={view}>
			{#each group.words as word (word.id)}
				{@render entry(word, categoryOf.get(word.category_id))}
			{/each}
		</ul>
	</section>
{/each}

{#snippet entry(word: Word, category?: Category)}
	<li>
		<button type="button" style:--letters={writingOf(word).length} onclick={() => onopen(word)}>
			<span class="writing"><Japanese text={writingOf(word)} /></span>
			<span class="reading">
				<Reading of={kanaOf(word)} dash={view === 'list'} soundOnly={!word.kanji} />
			</span>
			<span class="meaning">{word.meaning}</span>
			{#if category}
				<span class="category">
					<Icon icon={categoryIcon(category.icon)} size={18} /><span>{category.name}</span>
				</span>
			{/if}
		</button>
	</li>
{/snippet}

<style>
	section {
		container-type: inline-size;

		+ section {
			margin-top: calc(26 * var(--u));
		}
	}

	h2 {
		color: var(--color-faded-ink);
		font-size: calc(17 * var(--u));
		font-weight: 500;
		line-height: 1.5;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	button {
		width: 100%;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: -2px;
		}
	}

	.writing {
		font-weight: 300;
		line-height: 1.15;
		white-space: nowrap;
	}

	.meaning {
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.category {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--color-faded-ink);
	}

	/* The list: writing, sound, meaning and category in four columns under each other */
	.list {
		--column: min(calc(170 * var(--u)), 30cqi);
		--category: max(156px, calc(160 * var(--u))); /* As wide as "Transportation" */

		li {
			border-bottom: 1px solid var(--color-line);
		}

		button {
			display: grid;
			grid-template-columns: var(--column) minmax(0, 1fr) auto;
			grid-template-areas: 'writing meaning category' 'writing reading category';
			align-items: center;
			column-gap: var(--space-4);
			min-height: calc(72 * var(--u));
			padding: 8px 0;
		}

		.writing {
			grid-area: writing;
			/* A long word is written smaller, so the columns stay straight */
			font-size: clamp(15px, calc(var(--column) / var(--letters) - 1px), calc(43 * var(--u)));
		}

		.reading {
			grid-area: reading;

			> :global(.reading) {
				justify-content: flex-start;
			}
		}

		.meaning {
			grid-area: meaning;
			font-size: calc(20 * var(--u));
			white-space: nowrap;
		}

		.category span {
			display: none;
		}
	}

	@container (min-width: 700px) {
		.list {
			button {
				grid-template-columns: var(--column) minmax(0, 1fr) minmax(0, 1.2fr) var(--category);
				grid-template-areas: 'writing reading meaning category';
				min-height: calc(64 * var(--u));
			}

			.category span {
				display: inline;
			}
		}
	}

	/* The grid: one big square per word, ruled in the pale red of Japanese practice paper */
	.grid {
		--square: 158px;

		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(var(--square), 50% - 1px), 1fr));
		margin-top: var(--space-2);
		padding: 1px 0 0 1px;

		li {
			margin: -1px 0 0 -1px;
			border: 1px solid var(--color-practice-line);
			background-color: rgb(from var(--color-paper) r g b / 62%);
		}

		button {
			display: grid;
			grid-template-rows: 1fr auto auto;
			justify-items: center;
			height: 100%;
			padding: 10px 8px 14px;
			text-align: center;
		}

		/* The faint cross that helps to place a character */
		.writing {
			display: grid;
			place-items: center;
			width: 100%;
			height: calc(108 * var(--u));
			background:
				linear-gradient(var(--color-practice-line-pale) 0 0) 50% 50% / 1px 100% no-repeat,
				linear-gradient(var(--color-practice-line-pale) 0 0) 50% 50% / 100% 1px no-repeat;
			font-size: min(calc(66 * var(--u)), 136px / var(--letters));
		}

		.reading {
			margin-top: 8px;
		}

		.meaning {
			max-width: 100%;
			color: var(--color-soft-ink);
			white-space: nowrap;
		}

		.category {
			display: none;
		}
	}

	@media (hover: hover) {
		.list button:hover .meaning {
			color: var(--color-sun-red-dark);
		}

		.grid li:hover {
			background-color: var(--color-practice-pointed);
		}
	}

	@container (min-width: 1000px) {
		.grid {
			--square: 176px;
		}
	}
</style>
