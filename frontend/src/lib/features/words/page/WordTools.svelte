<!-- Search, order, and list or grid. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { GridViewIcon, ListViewIcon, SearchIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import LinkTabs from '#lib/components/ui/LinkTabs.svelte';
	import type { Preferences } from '#lib/types/backend.ts';
	import { queryAddress, sorts, type WordQuery } from '../wordQuery.ts';

	interface Props {
		query: WordQuery;
		view: Preferences['words_view'];
		onview: (view: Preferences['words_view']) => void;
	}

	let { query, view, onview }: Props = $props();

	/** Wait for a pause in typing, so the backend is not asked for every letter. */
	const PAUSE = 250;

	const views = [
		{ value: 'list', text: 'List', icon: ListViewIcon },
		{ value: 'grid', text: 'Grid', icon: GridViewIcon }
	] as const;

	let timer: ReturnType<typeof setTimeout>;
	let typing = $state<string>();
	const address = $derived(resolve('/(app)/words'));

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

	<div class="order">
		<LinkTabs
			label="Order"
			tabs={sorts.map(({ sort, text }) => ({
				text,
				href: address + queryAddress(query, { sort }),
				current: sort === query.sort
			}))}
		/>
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
</div>

<style>
	.tools {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-3) var(--space-6);

		@media (min-width: 768px) {
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: end;
		}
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
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: var(--space-2);

		:global(.link-tabs) {
			border: 0;
		}

		:global(.link-tabs a) {
			padding: 0 clamp(6px, 2.6vw, 12px);
		}
	}

	.views {
		display: flex;
	}

	button {
		display: grid;
		place-items: center;
		width: 44px;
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
