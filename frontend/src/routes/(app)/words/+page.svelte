<!-- All the user's words. The design: context/WORDS_PAGE_DESIGN.md -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { AddIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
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

	const timeZone = $derived(data.preferences.time_zone ?? 'UTC');
	const today = $derived(dayOf(new Date(), timeZone));
	const groups = $derived(groupWords(data.words, data.query.sort, today, timeZone));
	const filters = $derived(categoryFilters(data.categories, data.wordsPerCategory, data.total));

	async function show(chosen: Preferences['words_view']) {
		if (chosen === view) return;
		view = chosen;
		if (await savePreferences({ words_view: chosen })) return;
		view = data.preferences.words_view;
		toast.show('Your choice was not saved. Please try again.', 'problem');
	}

	const shown = $derived({
		words: data.words,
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
		<div class="top">
			<h1>Words</h1>
			<Button small shrinks icon={AddIcon} onclick={() => (adding = true)}>Add a word</Button>
		</div>
		<div class="side">
			<CategoryList {filters} query={data.query} />
			{#if data.toLearn}
				<ToLearnPreview list={data.toLearn} onopen={() => drawer.show()} />
			{/if}
		</div>
		<div class="words">
			<WordTools query={data.query} {view} onview={show} onfilter={() => (filtering = true)} />
			<div class="found">
				{#if view === 'grid'}
					<WordGrid {groups} onopen={(word: Word) => (open = word.id)} />
				{:else}
					<!-- The same words twice. Each screen shows the one that fits it. -->
					<div class="table"><WordTable {...shown} /></div>
					<div class="cards"><WordCards {...shown} /></div>
				{/if}
				<div class="none" role="status">
					{#if data.total === 0}
						<p>Your words will be here.</p>
						<MoreLink onclick={() => (adding = true)}>Add the first one</MoreLink>
					{:else if data.found === 0}
						<p>{data.query.search ? 'No word matches.' : 'No words in this category yet.'}</p>
						<MoreLink href={resolve('/(app)/words')}>Show all words</MoreLink>
					{/if}
				</div>
				{#if data.found > 10}
					<Pages
						query={data.query}
						found={data.found}
						perPage={data.perPage}
						onamount={showAmount}
					/>
				{/if}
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
		position: absolute;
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
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	h1 {
		font-size: calc(40 * var(--u));
		line-height: 1.15;
	}

	.words {
		min-width: 0;
	}

	.found {
		margin-top: calc(20 * var(--u));
	}

	.none:not(:empty) {
		padding: var(--space-6) 0;
		font-size: calc(20 * var(--u));
	}

	/* Phones and tablets: beside the To learn tab on the edge. There the filters have the categories. */
	@media (max-width: 1023px) {
		.top {
			min-height: 48px;
			padding-right: 138px;
		}

		.side {
			display: none;
		}
	}

	@media (max-width: 767px) {
		.top {
			padding-right: 66px;
		}

		.table {
			display: none;
		}
	}

	@media (min-width: 768px) {
		.cards {
			display: none;
		}
	}

	@media (min-width: 1024px) {
		main {
			grid-template-columns: calc(206 * var(--u)) minmax(0, 1fr);
			column-gap: clamp(28px, 3.4vw, 64px);
		}

		.top {
			grid-column: 1 / -1;
		}

		/* Stays beside a long list */
		.side {
			position: sticky;
			top: var(--space-4);
			align-self: start;
			/* Many categories scroll by themselves, so the words to learn stay in sight under them. What
			   is over it is the header and the title. */
			display: flex;
			flex-direction: column;
			gap: var(--space-4);
			max-height: calc(100svh - 182px);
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
