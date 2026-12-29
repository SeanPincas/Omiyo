<!-- The categories beside the words. Beside a wide list they are a column, above a narrow one a row
	that slides sideways. The choice is in the address, so each one is a link. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { WordsIcon } from '#lib/components/ui/appIcons.ts';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Category } from '#lib/types/backend.ts';
	import { queryAddress, type WordQuery } from '../wordQuery.ts';

	interface Props {
		categories: Category[];
		/** Words per category ID. A category without words is not in it. */
		counts: Record<number, number>;
		total: number;
		query: WordQuery;
	}

	let { categories, counts, total, query }: Props = $props();

	const choices = $derived([
		{ id: undefined, name: 'All words', icon: WordsIcon, count: total },
		...categories.map(({ id, name, icon }) => ({
			id,
			name,
			icon: categoryIcon(icon),
			count: counts[id] ?? 0
		}))
	]);

	/** In a row that slides, the chosen one may be out of sight */
	function keepInSight(list: HTMLElement) {
		const chosen = list.querySelector<HTMLElement>('[aria-current]');
		if (chosen) list.scrollLeft = chosen.offsetLeft - list.clientWidth / 2 + chosen.offsetWidth / 2;
	}
</script>

<nav aria-label="Categories">
	<ul {@attach keepInSight}>
		{#each choices as { id, name, icon, count } (id)}
			<li>
				<a
					href="{resolve('/(app)/words')}{queryAddress(query, { category: id })}"
					aria-current={id === query.category ? 'true' : undefined}
					class={[!count && 'empty']}
				>
					<Icon {icon} size={19} />
					<span class="name">{name}</span>
					<span class="count">{count}</span>
				</a>
			</li>
		{/each}
	</ul>
</nav>

<style>
	nav {
		min-width: 0;
	}

	ul {
		position: relative;
		display: flex;
		gap: var(--space-5);
		margin: 0 calc(-1 * var(--page-edge));
		padding: 0 var(--page-edge);
		overflow-x: auto;
		list-style: none;
		scrollbar-width: none;
	}

	li {
		flex: none;
	}

	a {
		position: relative;
		display: flex;
		align-items: center;
		gap: 9px;
		min-height: 44px;
		color: inherit;
		text-decoration: none;

		/* A red brush stroke, as under the tabs */
		&::before {
			content: '';
			position: absolute;
			inset: auto 0 2px;
			height: 3px;
			border-radius: 60% 40% 50% 50%;
			background: var(--color-sun-red);
			transform: scaleX(0);
			transform-origin: 0 50%;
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
	}

	.count,
	.empty {
		color: var(--color-faded-ink);
	}

	@media (hover: hover) {
		a:hover {
			color: var(--color-sun-red-dark);
		}
	}

	@media (min-width: 1024px) {
		ul {
			display: grid;
			gap: 0;
			margin: 0;
			padding: 0;
			overflow: visible;
		}

		a {
			min-height: calc(35 * var(--u));
			padding-left: 14px;

			&::before {
				inset: 18% auto 18% 0;
				width: 3px;
				height: auto;
				transform: scaleY(0);
				transform-origin: 50% 0;
			}
		}

		.name {
			flex: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		a::before {
			transition: none;
		}
	}
</style>
