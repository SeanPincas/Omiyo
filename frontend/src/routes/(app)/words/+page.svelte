<!-- All the user's words. The design: context/WORDS_PAGE_DESIGN.md -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { AddIcon, SearchIcon, WordsIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { quietScrollbar } from '#lib/components/ui/scrollingList.ts';
	import MoreLink from '#lib/components/ui/MoreLink.svelte';
	import { toast } from '#lib/components/ui/toast.svelte.ts';
	import valley from '#lib/features/landing/artwork/valley.webp';
	import { savePreferences } from '#lib/features/settings/savePreferences.ts';
	import TutorialEnd from '#lib/features/tutorial/TutorialEnd.svelte';
	import { categoryFilters } from '#lib/features/categories/categoryFilters.ts';
	import ToLearnDrawer from '#lib/features/toLearn/ToLearnDrawer.svelte';
	import ToLearnPreview from '#lib/features/toLearn/ToLearnPreview.svelte';
	import AddWordModal from '#lib/features/words/AddWordModal.svelte';
	import WordModal from '#lib/features/words/open/WordModal.svelte';
	import InkCircle from '#lib/features/words/page/InkCircle.svelte';
	import { wordsFetching } from '#lib/features/words/page/fetching.svelte.ts';
	import CategoryList from '#lib/features/words/page/CategoryList.svelte';
	import FilterModal from '#lib/features/words/page/FilterModal.svelte';
	import NotesModal from '#lib/features/words/page/NotesModal.svelte';
	import Pages from '#lib/features/words/page/Pages.svelte';
	import WordCards from '#lib/features/words/page/WordCards.svelte';
	import WordGrid from '#lib/features/words/page/WordGrid.svelte';
	import WordTable from '#lib/features/words/page/WordTable.svelte';
	import WordTools from '#lib/features/words/page/WordTools.svelte';
	import { dayOf, groupWords } from '#lib/features/words/wordGroups.ts';
	import { queryAddress } from '#lib/features/words/wordQuery.ts';
	import type { Preferences, Word } from '#lib/types/backend.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** The ID of the word that is open */
	let open = $state<number>();
	let notesOf = $state.raw<Word>();
	let filtering = $state(false);
	let adding = $state(false);
	let drawer: { show: () => void };
	let wordModal: { editWord: (word: Word) => Promise<void> };
	/** Changes at once. The account follows. */
	let view = $derived(data.preferences.words_view);

	const fetching = wordsFetching();
	const words = $derived(fetching.now ? [] : data.words);

	const timeZone = $derived(data.preferences.time_zone ?? 'UTC');
	const today = $derived(dayOf(new Date(), timeZone));
	const groups = $derived(groupWords(words, data.query.sort, today, timeZone));
	const filters = $derived(categoryFilters(data.categories, data.wordsPerCategory, data.total));

	async function show(chosen: Preferences['words_view']) {
		if (chosen === view) return;
		view = chosen;
		if (await savePreferences({ words_view: chosen })) return;
		view = data.preferences.words_view;
		toast.show('Your choice was not saved. Please try again.', 'problem');
	}

	const chosenCategory = $derived(filters.find(({ id }) => id === data.query.category));

	const shown = $derived({
		words,
		categories: data.categories,
		today,
		timeZone,
		onopen: (word: Word) => (open = word.id),
		onnotes: (word: Word) => (notesOf = word)
	});

	/** Starts at the first page again, because this one now holds other words */
	async function showAmount(amount: Preferences['words_per_page']) {
		if (amount === data.perPage) return;
		if (!(await savePreferences({ words_per_page: amount }))) {
			return toast.show('Your choice was not saved. Please try again.', 'problem');
		}
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved here
		await goto(resolve('/(app)/words') + queryAddress(data.query, { page: 1 }), { reset: false });
	}
</script>

<svelte:head><title>Words | Omiyo</title></svelte:head>

<div class="scene">
	<img class="hills" src={valley} alt="" />
	<main class="page-width">
		<h1>Words</h1>
		<div class="bar">
			<div class="tools">
				<WordTools query={data.query} {view} onview={show} onfilter={() => (filtering = true)} />
			</div>
			<div class="add">
				<Button small shrinks icon={AddIcon} onclick={() => (adding = true)}>Add a word</Button>
			</div>
		</div>
		<div class="side">
			<CategoryList {filters} query={data.query} />
			{#if data.toLearn}
				<ToLearnPreview list={data.toLearn} onopen={() => drawer.show()} />
			{/if}
		</div>
		<div class="words">
			<div class="found">
				<!-- A new page of words starts at its top -->
				{#key data.query}
					<div class={['list scrolls', !words.length && 'without']} {@attach quietScrollbar}>
						{#if view === 'grid'}
							<WordGrid {groups} onopen={(word: Word) => (open = word.id)} />
						{:else}
							<!-- The same words twice. Each screen shows the one that fits it. -->
							<div class="table"><WordTable {...shown} query={data.query} /></div>
							<div class="cards"><WordCards {...shown} /></div>
						{/if}
						<div class="none" role="status">
							{#if fetching.now}
								<InkCircle icon={WordsIcon} text="Fetching words" drawing />
							{:else if data.total === 0}
								<InkCircle icon={WordsIcon} text="No words yet">
									<MoreLink onclick={() => (adding = true)}>Add the first one</MoreLink>
								</InkCircle>
							{:else if data.found === 0}
								<InkCircle
									icon={(!data.query.search && chosenCategory?.icon) || SearchIcon}
									text={data.query.search ? 'No word matches' : 'No words in this category yet'}
								>
									<MoreLink href={resolve('/(app)/words')}>Show all words</MoreLink>
								</InkCircle>
							{/if}
						</div>
					</div>
				{/key}
				<Pages query={data.query} found={data.found} perPage={data.perPage} onamount={showAmount} />
			</div>
		</div>
	</main>
	<ToLearnDrawer bind:this={drawer} list={data.toLearn} categories={data.categories} />
</div>

<FilterModal bind:open={filtering} query={data.query} {view} {filters} onview={show} />
<NotesModal bind:word={notesOf} onedit={(word: Word) => void wordModal.editWord(word)} />
<AddWordModal bind:open={adding} categories={data.categories} />

<WordModal
	bind:this={wordModal}
	words={data.words}
	bind:open
	categories={data.categories}
	{timeZone}
/>

<TutorialEnd
	words={data.words.slice(0, 3).toReversed()}
	open={page.url.searchParams.has('tutorial')}
	onclose={() => void goto(resolve('/(app)/words'), { replace: true })}
/>

<style>
	/* --u is one pixel of the design. Like Home, it follows the height and the width of a large
	   window. The text never gets smaller than 15px. */
	.scene {
		--u: 1px;
		--top: var(--page-gap, var(--space-5));

		position: relative;
		isolation: isolate;
		overflow: clip;
		min-height: calc(100svh - 65px);
		padding: var(--top) 0 160px;
	}

	.hills {
		position: fixed; /* It stays in sight under a long list */
		z-index: -1;
		inset: auto 0 -46px;
		width: 100%;
		height: 300px;
		object-fit: fill;
		opacity: 0.62;
		mask-image: linear-gradient(transparent, #000 60%);
	}

	main {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-4);
	}

	/* Phones: the button is right of the title, and the search has its own row */
	.bar {
		display: contents;
	}

	.tools,
	.words {
		grid-column: 1 / -1;
		order: 1;
		min-width: 0;
	}

	h1 {
		font-size: calc(40 * var(--u));
		line-height: 1.15;
	}

	/* In the middle of the room that the words would have */
	.without {
		display: flex;
		flex-direction: column;
	}

	.without .none {
		flex: 1;
		display: grid;
		place-content: center;
		min-height: 300px;
	}

	/* Phones and tablets: beside the To learn tab on the edge. There the filters have the categories. */
	@media (max-width: 1023px) {
		/* The page scrolls, not the list */
		.list {
			overflow: visible;
			scrollbar-gutter: auto;
		}

		h1 {
			min-height: 48px;
		}

		.side {
			display: none;
		}
	}

	@media (max-width: 767px) {
		.add {
			margin-right: 66px;
		}

		.table {
			display: none;
		}
	}

	@media (min-width: 768px) {
		.cards {
			display: none;
		}

		/* Search, list or grid, and the button always at the right end, in one row over the table */
		.bar {
			display: flex;
			grid-column: 1 / -1;
			align-items: center;
			gap: var(--space-4);
		}

		.tools {
			flex: 1;
			order: 0;
		}
	}

	@media (min-width: 1024px) {
		.scene {
			padding-bottom: calc(12 * var(--u));
		}

		main {
			grid-template-rows: auto minmax(0, 1fr);
			height: calc(100svh - 65px - var(--top) - 12 * var(--u));
			min-height: 420px;
			/* In a low window the letters stay readable, so the categories keep their room */
			grid-template-columns: max(220px, calc(206 * var(--u))) minmax(0, 1fr);
			column-gap: clamp(28px, 3.4vw, 64px);
		}

		.bar {
			grid-column: 2;
		}

		/* Behind the list and the page buttons, so only a hint of them */
		.hills {
			height: 190px;
			opacity: 0.3;
		}

		/* One screen: a long list scrolls in its own place, and the pages stay in sight under it */
		.words {
			grid-column: 2;
			align-self: stretch;
			display: grid;
			min-height: 260px;
		}

		/* The pages lie on the list, so the words go by behind their glass */
		.found {
			--glass-edge: 14px;

			display: grid;
			grid-template: minmax(0, 1fr) / minmax(0, 1fr);
			align-items: end;
			min-height: 0;

			> :global(*) {
				grid-area: 1 / 1;
			}
		}

		.list {
			align-self: stretch;
			margin: 0 -25px 0 -14px;
			padding: 0 14px 74px;
		}

		.side {
			align-self: stretch;
			/* Many categories scroll by themselves, so the words to learn stay in sight under them */
			display: flex;
			flex-direction: column;
			gap: var(--space-4);
			min-height: 0;

			/* The words to learn end where the row with the pages ends */
			> :global(:nth-child(2)) {
				margin-top: auto;
			}
		}
	}

	@media (min-width: 1400px) {
		.scene {
			--u: clamp(0.88px, min((100svh - 65px) / 868, 100vw / 1500), 1.6px);
		}

		main {
			--text-body: max(15px, calc(17 * var(--u)));

			font-size: var(--text-body);
		}
	}
</style>
