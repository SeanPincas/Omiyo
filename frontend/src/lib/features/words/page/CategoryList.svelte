<!-- The categories beside the words on laptops. Phones and tablets have them in the filter window. The
	choice is in the address, so each one is a link. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { CategoryFilter } from '#lib/features/categories/categoryFilters.ts';
	import { queryAddress, type WordQuery } from '../wordQuery.ts';

	let { filters, query }: { filters: CategoryFilter[]; query: WordQuery } = $props();

	/** In a long list that scrolls, the chosen one may be out of sight */
	function keepInSight(list: HTMLElement) {
		const chosen = list.querySelector<HTMLElement>('[aria-current]');
		if (chosen) list.scrollTop = chosen.offsetTop - list.clientHeight / 2;
	}
</script>

<nav aria-label="Categories" {@attach keepInSight}>
	{#each filters as { id, name, icon, count } (id)}
		<a
			href="{resolve('/(app)/words')}{queryAddress(query, { category: id })}"
			aria-current={id === query.category ? 'true' : undefined}
			class={[!count && 'empty']}
		>
			<Icon {icon} size={19} />
			<span class="name">{name}</span>
			<span class="count">{count}</span>
		</a>
	{/each}
</nav>

<style>
	nav {
		position: relative;
		display: grid;
		align-content: start;
		min-height: 120px;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--color-sun-red) transparent;
		scrollbar-gutter: stable;
	}

	a {
		position: relative;
		display: flex;
		align-items: center;
		gap: 9px;
		min-height: calc(33 * var(--u));
		padding-left: 14px;
		color: inherit;
		text-decoration: none;

		/* A red brush stroke, as under the tabs */
		&::before {
			content: '';
			position: absolute;
			inset: 18% auto 18% 0;
			width: 3px;
			border-radius: 60% 40% 50% 50%;
			background: var(--color-sun-red);
			transform: scaleY(0);
			transform-origin: 50% 0;
			transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
		}

		&[aria-current] {
			font-weight: 600;

			&::before {
				transform: none;
			}
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: -2px;
		}

		&:hover {
			color: var(--color-sun-red-dark);
		}
	}

	.name {
		flex: 1;
	}

	.count,
	.empty:not(:hover) {
		color: var(--color-faded-ink);
	}

	@media (prefers-reduced-motion: reduce) {
		a::before {
			transition: none;
		}
	}
</style>
