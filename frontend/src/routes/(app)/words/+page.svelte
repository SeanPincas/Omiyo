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
	import WordModal from '#lib/features/words/open/WordModal.svelte';
	import CategoryFilter from '#lib/features/words/page/CategoryFilter.svelte';
	import Pages from '#lib/features/words/page/Pages.svelte';
	import WordGroups from '#lib/features/words/page/WordGroups.svelte';
	import WordTools from '#lib/features/words/page/WordTools.svelte';
	import { dayOf, groupWords } from '#lib/features/words/wordGroups.ts';
	import type { Preferences, Word } from '#lib/types/backend.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	/** The ID of the word that is open */
	let open = $state<number>();
	/** Changes at once. The account follows. */
	let view = $derived(data.preferences.words_view);

	const timeZone = $derived(data.preferences.time_zone ?? 'UTC');
	const groups = $derived(
		groupWords(data.words, data.query.sort, dayOf(new Date(), timeZone), timeZone)
	);

	async function show(chosen: Preferences['words_view']) {
		if (chosen === view) return;
		view = chosen;
		if (await savePreferences({ words_view: chosen })) return;
		view = data.preferences.words_view;
		toast.show('Your choice was not saved. Please try again.', 'problem');
	}
</script>

<svelte:head><title>Words | Omiyo</title></svelte:head>

<div class="scene">
	<img class="hills" src={valley} alt="" />
	<main class="page-width">
		<div class="top">
			<h1>Words</h1>
			<Button small icon={AddIcon} href={resolve('/(app)/home')}>Add a word</Button>
		</div>
		<div class="categories">
			<CategoryFilter
				categories={data.categories}
				counts={data.wordsPerCategory}
				total={data.total}
				query={data.query}
			/>
		</div>
		<div class="words">
			<WordTools query={data.query} {view} onview={show} />
			<div class="found">
				<WordGroups
					{groups}
					categories={data.categories}
					{view}
					onopen={(word: Word) => (open = word.id)}
				/>
				<div class="none" role="status">
					{#if data.total === 0}
						<p>Your words will be here.</p>
						<MoreLink href={resolve('/(app)/home')}>Add the first one</MoreLink>
					{:else if data.found === 0}
						<p>{data.query.search ? 'No word matches.' : 'No words in this category yet.'}</p>
						<MoreLink href={resolve('/(app)/words')}>Show all words</MoreLink>
					{/if}
				</div>
				{#if data.pages > 1}<Pages query={data.query} last={data.pages} />{/if}
			</div>
		</div>
	</main>
</div>

<WordModal words={data.words} bind:open categories={data.categories} {timeZone} />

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

		position: relative;
		isolation: isolate;
		overflow: clip;
		min-height: calc(100svh - 65px);
		padding: var(--space-5) 0 160px;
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
		grid-template-areas: 'top' 'categories' 'words';
		gap: var(--space-4) clamp(32px, 4vw, 72px);
	}

	.top {
		grid-area: top;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	h1 {
		font-size: calc(40 * var(--u));
		line-height: 1.15;
	}

	.categories {
		grid-area: categories;
	}

	.words {
		grid-area: words;
		min-width: 0;
	}

	.found {
		margin-top: calc(20 * var(--u));
	}

	.none:not(:empty) {
		padding: var(--space-6) 0;
		font-size: calc(20 * var(--u));
	}

	@media (min-width: 1024px) {
		main {
			grid-template-columns: calc(206 * var(--u)) minmax(0, 1fr);
			grid-template-areas: 'top top' 'categories words';
		}

		/* Stays beside a long list */
		.categories {
			position: sticky;
			top: var(--space-4);
			align-self: start;
			max-height: calc(100svh - 2 * var(--space-4));
			overflow-y: auto;
			scrollbar-width: none;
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
