<!-- The order of the words, and list or grid. On laptops beside the search, on phones and tablets in the
	filter window. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { GridViewIcon, ListViewIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import LinkTabs from '#lib/components/ui/LinkTabs.svelte';
	import type { Preferences } from '#lib/types/backend.ts';
	import { queryAddress, sorts, type WordQuery, type WordSort } from '../wordQuery.ts';

	interface Props {
		query: WordQuery;
		view: Preferences['words_view'];
		onview: (view: Preferences['words_view']) => void;
		/** The table sorts by its column titles, so there only list or grid is left */
		viewOnly?: boolean;
		/** Keeps the choice here. Without it, the page changes at once. */
		onsort?: (sort: WordSort) => void;
	}

	let { query, view, onview, viewOnly = false, onsort }: Props = $props();

	const views = [
		{ value: 'list', text: 'List', icon: ListViewIcon },
		{ value: 'grid', text: 'Grid', icon: GridViewIcon }
	] as const;
</script>

<div class="order">
	{#if !viewOnly}<LinkTabs
			label="Order"
			tabs={sorts.map(({ sort, text }) => ({
				text,
				href: resolve('/(app)/words') + queryAddress(query, { sort }),
				current: sort === query.sort,
				onpick: onsort && (() => onsort(sort))
			}))}
		/>{/if}
	<div class="views" role="group" aria-label="Show as">
		{#each views as { value, text, icon } (value)}
			<button
				type="button"
				aria-label={text}
				title={text}
				aria-pressed={view === value}
				onclick={() => onview(value)}
			>
				<Icon {icon} size={22} />
			</button>
		{/each}
	</div>
</div>

<style>
	.order {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: 0 var(--space-1);

		:global(.link-tabs) {
			grid-auto-columns: max-content;
			border: 0;
		}

		:global(.link-tabs a) {
			padding: 0 clamp(4px, 2.6vw - 4px, 12px);
		}
	}

	.views {
		display: flex;
	}

	button {
		display: grid;
		place-items: center;
		width: clamp(38px, 10vw, 44px);
		height: 46px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--color-faded-ink);
		cursor: pointer;

		&:hover,
		&[aria-pressed='true'] {
			color: var(--color-sun-red);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: -2px;
			border-radius: var(--radius);
		}
	}
</style>
