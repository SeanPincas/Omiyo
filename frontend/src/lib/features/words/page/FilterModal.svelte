<!-- Phones and tablets: the order, list or grid, and the categories in one window. Nothing changes
	until the red button. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Dropdown from '#lib/components/ui/Dropdown.svelte';
	import type { CategoryFilter } from '#lib/features/categories/categoryFilters.ts';
	import { withSoftHyphen } from '#lib/features/categories/softHyphen.ts';
	import type { Preferences } from '#lib/types/backend.ts';
	import { queryAddress, type WordQuery, type WordSort } from '../wordQuery.ts';
	import WordOrder from './WordOrder.svelte';

	interface Props {
		open: boolean;
		query: WordQuery;
		view: Preferences['words_view'];
		filters: CategoryFilter[];
		/** Done when it is saved */
		onview: (view: Preferences['words_view']) => Promise<void>;
	}

	let { open = $bindable(), query, view, filters, onview }: Props = $props();

	// What is chosen here. It starts again with the page each time the window opens.
	let category = $derived(open ? query.category : undefined);
	let sort = $derived(open ? query.sort : 'newest');
	let look = $derived(open ? view : 'list');

	/** With a search nobody knows yet how many are found */
	const count = $derived(query.search ? 0 : filters.find(({ id }) => id === category)?.count);

	/** All words is the choice without an ID */
	const choices = $derived(
		filters.map(({ id, name, icon, count }) => ({
			value: String(id ?? ''),
			text: name,
			tileText: withSoftHyphen(name),
			icon,
			count
		}))
	);

	async function show() {
		const address = resolve('/(app)/words') + queryAddress(query, { category, sort });
		const chosen = look;
		open = false;
		// One after the other, or the page could come back with the view from before
		await onview(chosen);
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved above
		await goto(address, { reset: false });
	}

	function clear() {
		category = undefined;
		sort = 'newest';
	}
</script>

<Modal {open} title="Filters" onclose={() => (open = false)}>
	<div class="filters">
		<WordOrder
			query={{ ...query, sort }}
			view={look}
			onview={(chosen: Preferences['words_view']) => (look = chosen)}
			onsort={(chosen: WordSort) => (sort = chosen)}
		/>
		<Dropdown
			label="Category"
			{choices}
			bind:value={
				() => String(category ?? ''), (chosen) => (category = chosen ? Number(chosen) : undefined)
			}
		/>
		<div class="buttons">
			<Button kind="secondary" onclick={clear}>Clear</Button>
			<Button onclick={show}>
				{count ? `Show ${count} ${count === 1 ? 'word' : 'words'}` : 'Show words'}
			</Button>
		</div>
	</div>
</Modal>

<style>
	.filters {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	/* Always in sight, also when the list of categories is open in a low window */
	.buttons {
		position: sticky;
		bottom: 0;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--space-3);
		margin: 0 calc(-1 * var(--space-2)) calc(-1 * var(--space-4));
		padding: var(--space-3) var(--space-2) var(--space-4);
		background: linear-gradient(transparent, var(--color-sheet) 12px);

		&.buttons :global(.button) {
			padding-inline: clamp(8px, 4vw, 28px);
			text-wrap: nowrap;
		}
	}
</style>
