<!-- The words in a table. The column titles sort it. A click on a row opens the word. Laptops show the example and the note in the
	row, and tablets a square button that opens them. Phones have WordCards in its place. -->
<script lang="ts">
	import {
		AToZIcon,
		NewestIcon,
		NoteIcon,
		OldestIcon,
		ZToAIcon
	} from '#lib/components/ui/appIcons.ts';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { kanaToRomaji, spellSounds } from '#lib/japanese/kana.ts';
	import type { Category, Word } from '#lib/types/backend.ts';
	import { dayAdded } from '../wordGroups.ts';
	import { hasNotes, kanaOf } from '../wordText.ts';
	import type { WordQuery } from '../wordQuery.ts';
	import NotesPreview from './NotesPreview.svelte';
	import SortTitle from './SortTitle.svelte';

	interface Props {
		words: Word[];
		query: WordQuery;
		categories: Category[];
		/** The day where the user is, such as 2026-12-29 */
		today: string;
		timeZone: string;
		onopen: (word: Word) => void;
		onnotes: (word: Word) => void;
	}

	let { words, query, categories, today, timeZone, onopen, onnotes }: Props = $props();

	const columns = [
		{ name: 'kanji', text: 'Kanji', sort: 'kanji' },
		{ name: 'letters', text: 'Kana', sort: 'kana' },
		{ name: 'sound', text: 'Sound', sort: 'sound' },
		{ name: 'meaning', text: 'Meaning', sort: 'alphabetical' }
	] as const;

	const newest = $derived(query.sort === 'newest');
	const oldest = $derived(query.sort === 'oldest');
	const categoryOf = $derived(new Map(categories.map((category) => [category.id, category])));
</script>

<div class="box">
	<table>
		<thead class="glass">
			<tr>
				{#each columns as { name, text, sort } (name)}
					{@const forwards = query.sort === sort}
					{@const backwards = query.sort === `${sort}-backwards`}
					<th
						class={name}
						scope="col"
						aria-sort={forwards ? 'ascending' : backwards ? 'descending' : undefined}
					>
						<SortTitle
							{text}
							{query}
							sort={forwards ? `${sort}-backwards` : sort}
							hint={forwards ? `${text}, Z to A` : `${text}, A to Z`}
							icon={backwards ? ZToAIcon : AToZIcon}
							current={forwards || backwards}
						/>
					</th>
				{/each}
				<th class="notes" scope="col">Notes / Examples</th>
				<th class="category" scope="col">Category</th>
				<th
					class="added"
					scope="col"
					aria-sort={newest ? 'descending' : oldest ? 'ascending' : undefined}
				>
					<SortTitle
						text="Date Added"
						{query}
						sort={newest ? 'oldest' : 'newest'}
						hint={newest ? 'Oldest first' : 'Newest first'}
						icon={oldest ? OldestIcon : NewestIcon}
						current={newest || oldest}
					/>
				</th>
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
					<!-- Without kanji the sound is red and spelled: a - ka -->
					<td class={['sound', !word.kanji && 'spelled']} lang="ja-Latn">
						{word.kanji ? kanaToRomaji(kanaOf(word)) : spellSounds(kanaOf(word))}
					</td>
					<td class="meaning">
						<!-- Covers its whole row -->
						<button type="button" class="open" onclick={() => onopen(word)}>{word.meaning}</button>
					</td>
					<td class="notes">
						<div class="sentences"><NotesPreview {word} /></div>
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
					<td class="category">
						{#if category}
							<span>
								<Icon icon={categoryIcon(category.icon)} size={18} />
								<span class="name">{category.name}</span>
							</span>
						{/if}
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

	/* The word, its meaning and its notes stand together, and at the end the category and the day. The
	   columns have a set width. Only the meaning and the notes share the room that is left. */
	tr {
		--kanji: clamp(76px, 8.2cqi, 124px);
		--reading: clamp(84px, 60px + 4.5cqi, 142px); /* Kana and sound */
		--category: clamp(122px, 12.5cqi, 190px);
		--notes: 78px; /* The button. Its title takes two lines. */

		position: relative;
		display: grid;
		grid-template-columns:
			var(--kanji) var(--reading) var(--reading) minmax(96px, 1fr) var(--notes)
			var(--category) 116px;
		align-items: center;
		column-gap: clamp(10px, 1.25cqi, 20px);
		border-bottom: 1px solid var(--color-line);
	}

	th,
	td {
		text-align: center;
	}

	/* The titles stay over a list that scrolls. The words go by behind their glass. */
	thead {
		position: sticky;
		z-index: 1;
		top: 0;
		margin: 0 calc(-1 * var(--glass-edge, 10px));
		padding: 0 var(--glass-edge, 10px);
		border-radius: 12px;
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 90%); /* It lies flat, without a shadow */
	}

	thead tr {
		min-height: 42px;
		border: 0; /* The edge of the glass is enough */
	}

	th {
		padding: 4px 0;
		line-height: 1.25;
		font-weight: 600;
	}

	td {
		padding: 0;
	}

	/* The word reads as one line, so its parts start at the same place in every row */
	.kanji,
	.letters,
	.sound,
	th.meaning,
	td.meaning {
		text-align: left;
	}

	.added {
		text-align: right;
	}

	tbody tr {
		min-height: calc(62 * var(--u));
		padding: 5px 0;
	}

	td.kanji {
		/* A long word is written smaller, so the columns stay straight. The longest take two lines. */
		font-size: clamp(15px, calc((var(--kanji) - 4px) / var(--letters)), calc(38 * var(--u)));
		font-weight: 300;
		line-height: 1.15;
		overflow-wrap: anywhere;
	}

	td.letters {
		font-size: calc(19 * var(--u));
		line-height: 1.35;
	}

	td.sound {
		font-family: var(--font-english);
	}

	.spelled {
		color: var(--color-sun-red);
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
		text-align: inherit;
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
			justify-content: center;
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
		margin-inline: auto;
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

	.sentences {
		display: none;
	}

	/* Laptops: the sentences themselves */
	@media (min-width: 1024px) {
		tr {
			--notes: minmax(0, 1.7fr);
		}

		.notes {
			text-align: left;
		}

		.sentences {
			display: block;
		}

		.square {
			display: none;
		}
	}

	/* The smallest laptops, beside the categories: only the icon of the category */
	@container (max-width: 860px) {
		@media (min-width: 1024px) {
			tr {
				--kanji: 66px;
				--reading: 82px;
				--category: 68px;
				--notes: minmax(0, 1fr);

				column-gap: 9px;
				font-size: 15px;
			}

			.open,
			td.letters {
				font-size: 17px;
			}

			.name {
				position: absolute;
				clip-path: inset(50%);
			}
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
