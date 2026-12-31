<!-- The words in a table. A click on a row opens the word, and the square button its note and example.
	Phones have WordCards in its place. -->
<script lang="ts">
	import { NoteIcon } from '#lib/components/ui/appIcons.ts';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { kanaToRomaji } from '#lib/japanese/kana.ts';
	import type { Category, Word } from '#lib/types/backend.ts';
	import { dayAdded } from '../wordGroups.ts';
	import { hasNotes, kanaOf } from '../wordText.ts';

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

<div class="box">
	<table>
		<thead>
			<tr>
				<th class="kanji" scope="col">Kanji</th>
				<th class="letters" scope="col">Kana</th>
				<th class="sound" scope="col">Sound</th>
				<th class="meaning" scope="col">Meaning</th>
				<th class="category" scope="col">Category</th>
				<th class="notes" scope="col">Notes / Examples</th>
				<th class="added" scope="col">Added</th>
			</tr>
		</thead>
		<tbody>
			{#each words as word (word.id)}
				{@const category = categoryOf.get(word.category_id)}
				<tr>
					<td class="kanji" style:--letters={word.kanji?.length ?? 1}>
						{#if word.kanji}<Japanese text={word.kanji} />{/if}
					</td>
					<td class={['letters', !word.kanji && 'no-kanji']}>
						<span class="kana" lang="ja">{kanaOf(word)}</span>
					</td>
					<td class="sound" lang="ja-Latn">{kanaToRomaji(kanaOf(word))}</td>
					<td class="meaning">
						<!-- Covers its whole row -->
						<button type="button" class="open" onclick={() => onopen(word)}>{word.meaning}</button>
					</td>
					<td class="category">
						{#if category}
							<span>
								<Icon icon={categoryIcon(category.icon)} size={18} />
								{category.name}
							</span>
						{/if}
					</td>
					<td class="notes">
						<button
							type="button"
							class={['square', !hasNotes(word) && 'blank']}
							aria-label="Notes and examples of {word.meaning}"
							title="Notes and examples"
							onclick={() => onnotes(word)}
						>
							<Icon icon={NoteIcon} size={20} />
						</button>
					</td>
					<td class="added">{dayAdded(word, today, timeZone)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.box {
		container-type: inline-size;
	}

	table,
	thead,
	tbody {
		display: block;
	}

	/* Every part has its own column */
	tr {
		--kanji: clamp(80px, 11cqi, 150px);
		--notes: 78px; /* Its title takes two lines */

		position: relative;
		display: grid;
		grid-template-columns:
			var(--kanji) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.25fr)
			minmax(136px, 0.9fr) var(--notes) 88px;
		align-items: center;
		column-gap: clamp(10px, 1.6cqi, 20px);
		border-bottom: 1px solid var(--color-line);
	}

	thead tr {
		min-height: 38px;
		border-color: var(--color-sun-red);
	}

	th {
		padding: 4px 0;
		line-height: 1.25;
		font-weight: 600;
		text-align: left;
	}

	td {
		padding: 0;
	}

	tbody tr {
		min-height: calc(62 * var(--u));
		padding: 5px 0;
	}

	td.kanji {
		/* A long word is written smaller, so the columns stay straight */
		font-size: clamp(15px, calc((var(--kanji) - 4px) / var(--letters)), calc(38 * var(--u)));
		font-weight: 300;
		line-height: 1.15;
		white-space: nowrap;
	}

	td.letters {
		font-size: calc(19 * var(--u));
		line-height: 1.35;
	}

	td.sound {
		font-family: var(--font-english);
	}

	td.letters,
	td.sound {
		overflow-wrap: anywhere;
	}

	td.meaning {
		min-width: 0;
	}

	.open {
		max-width: 100%;
		padding: 0;
		overflow: hidden;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-size: calc(19 * var(--u));
		font-weight: 600;
		line-height: 1.35;
		text-align: left;
		overflow-wrap: anywhere;
		cursor: pointer;

		&::after {
			content: '';
			position: absolute;
			inset: 0;
		}

		&:focus-visible {
			outline: none;

			&::after {
				outline: 2px solid var(--color-sun-red);
				outline-offset: -2px;
			}
		}
	}

	td.category {
		color: var(--color-faded-ink);

		> span {
			display: flex;
			align-items: center;
			gap: 7px;
			white-space: nowrap;
		}
	}

	td.added {
		color: var(--color-faded-ink);
		white-space: nowrap;
	}

	.square {
		position: relative;
		z-index: 1; /* Over the button of the row */
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 1px solid var(--color-practice-edge);
		border-radius: var(--radius);
		background-color: var(--color-sheet);
		color: var(--color-sun-red);
		cursor: pointer;
		transition: background-color 150ms ease;

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}
	}

	/* Nothing written yet */
	.blank {
		border-color: var(--color-tile-line);
		background: none;
		color: var(--color-faded-ink);
	}

	/* The smallest laptops, beside the categories */
	@container (max-width: 719px) {
		tr {
			--kanji: 70px;
			--notes: 68px;

			grid-template-columns:
				var(--kanji) minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.3fr)
				118px var(--notes) 74px;
			column-gap: 8px;
			font-size: 15px;
		}

		.open,
		td.letters {
			font-size: 17px;
		}
	}

	@container (min-width: 960px) {
		tr {
			--notes: max(138px, calc(142 * var(--u)));
		}
	}

	@media (min-width: 1024px) {
		.square {
			width: 40px;
			height: 40px;
		}
	}

	@media (hover: hover) {
		tbody tr:hover {
			background-color: rgb(from var(--color-selected) r g b / 60%);
		}

		.square:hover {
			background-color: var(--color-sun-red);
			color: var(--color-on-sun-red);
		}
	}
</style>
