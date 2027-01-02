<!-- Search, and beside it list or grid. The grid has the order there too, because it has no column titles. On phones and tablets one button opens a window with
	all of them, and the categories. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { FilterIcon, SearchIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Preferences } from '#lib/types/backend.ts';
	import { filtersUsed, queryAddress, type WordQuery } from '../wordQuery.ts';
	import WordOrder from './WordOrder.svelte';

	interface Props {
		query: WordQuery;
		view: Preferences['words_view'];
		onview: (view: Preferences['words_view']) => void;
		onfilter: () => void;
	}

	let { query, view, onview, onfilter }: Props = $props();

	/** Wait for a pause in typing, so the backend is not asked for every letter. */
	const PAUSE = 250;

	let timer: ReturnType<typeof setTimeout>;
	let typing = $state<string>();
	const address = $derived(resolve('/(app)/words'));
	const used = $derived(filtersUsed(query));

	function look(event: Event & { currentTarget: HTMLInputElement }) {
		typing = event.currentTarget.value;
		clearTimeout(timer);
		timer = setTimeout(() => void show(), PAUSE);
	}

	async function show() {
		const search = typing?.trim() ?? '';
		if (search !== query.search) {
			// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved above
			await goto(address + queryAddress(query, { search }), { replace: true, reset: false });
		}
		if (typing?.trim() === search) typing = undefined;
	}

	$effect(() => () => clearTimeout(timer));
</script>

<div class="tools">
	<label class="search">
		<Icon icon={SearchIcon} />
		<input
			type="search"
			aria-label="Search your words"
			placeholder="Search in Japanese or English"
			maxlength="100"
			value={typing ?? query.search}
			oninput={look}
		/>
	</label>

	<div class="order"><WordOrder {query} {view} {onview} viewOnly={view === 'list'} /></div>
	<button
		type="button"
		class={['filter', used && 'used']}
		aria-label={used ? `Filters, ${used} used` : 'Filters'}
		aria-haspopup="dialog"
		onclick={onfilter}
	>
		<Icon icon={FilterIcon} size={22} />
		{#if used}<span class="number">{used}</span>{/if}
	</button>
</div>

<style>
	.tools {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: end;
		gap: var(--space-3);
	}

	.search {
		display: flex;
		align-items: center;
		gap: 10px;
		border-bottom: 1.5px solid var(--color-ink);
		cursor: text;

		&:focus-within {
			border-color: var(--color-sun-red);
			box-shadow: 0 1.5px 0 var(--color-sun-red);
		}
	}

	input {
		width: 100%;
		min-width: 0;
		height: 46px;
		padding: 0;
		border: 0;
		outline: none; /* The line under it shows the focus */
		background: none;
		color: inherit;
		font: inherit;

		&::placeholder {
			color: var(--color-faded-ink);
			opacity: 1;
		}
	}

	.order {
		display: none;
	}

	.filter {
		position: relative;
		display: grid;
		place-items: center;
		width: 46px;
		height: 46px;
		padding: 0;
		border: 1px solid var(--color-practice-edge);
		border-radius: var(--radius);
		background-color: var(--color-sheet);
		color: var(--color-sun-red);
		cursor: pointer;

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}

		.number {
			position: absolute;
			top: -9px;
			right: -7px;
		}
	}

	.used {
		border-color: var(--color-sun-red);
		box-shadow: inset 0 0 0 1px var(--color-sun-red);
	}

	@media (min-width: 1024px) {
		.tools {
			column-gap: var(--space-6);
		}

		.order {
			display: block;
		}

		.filter {
			display: none;
		}
	}
</style>
