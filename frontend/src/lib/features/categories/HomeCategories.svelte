<!-- All categories with how many words they have. The same modal adds and changes them. -->
<script lang="ts">
	import { AddIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { slideSideways } from '#lib/components/ui/slideSideways.ts';
	import type { Category } from '#lib/types/backend.ts';
	import CategoryModal from './CategoryModal.svelte';

	interface Props {
		categories: Category[];
		/** Words per category ID. A category without words is not in it. */
		counts: Record<number, number>;
		/** The address of the form action. */
		action: string;
	}

	let { categories, counts, action }: Props = $props();

	/** The category in the modal, "new" for an empty one, or nothing while it is closed */
	let editing = $state.raw<Category | 'new'>();
</script>

<section aria-labelledby="categories-title">
	<div class="top">
		<h2 id="categories-title">Categories</h2>
		<Button small low icon={AddIcon} onclick={() => (editing = 'new')}>Add Category</Button>
	</div>
	<ul {@attach slideSideways}>
		{#each categories as category (category.id)}
			{@const count = counts[category.id] ?? 0}
			<li>
				<button
					type="button"
					class={{ filled: count }}
					aria-label="Edit {category.name}, {count} words"
					onclick={() => (editing = category)}
				>
					<Icon icon={categoryIcon(category.icon)} size={18} />
					<span class="name">{category.name}</span>
					<span class="count">{count}</span>
				</button>
			</li>
		{/each}
	</ul>
</section>

<CategoryModal {editing} {action} onclose={() => (editing = undefined)} />

<style>
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2);
	}

	/* Long strips in four rows. They fill a column from top to bottom, and slide sideways. */
	ul {
		--row: 44px;

		display: grid;
		grid-template-rows: repeat(var(--category-rows, 4), var(--row));
		grid-auto-flow: column;
		grid-auto-columns: max-content; /* As wide as its longest name */
		justify-content: start;
		gap: 6px var(--space-2);
		margin: var(--space-2) calc(-1 * var(--space-1)) 0;
		padding: 2px var(--space-1); /* Room for the ring of the keyboard focus */
		overflow-x: auto;
		overscroll-behavior-x: contain;
		list-style: none;
		scrollbar-width: none;
	}

	li {
		min-width: 146px;
	}

	li button {
		display: flex;
		align-items: stretch;
		gap: 9px;
		width: 100%;
		height: 100%;
		padding: 0 0 0 10px;
		overflow: hidden;
		border: 1px solid var(--color-tile-line);
		border-radius: var(--radius);
		background-color: rgb(255 254 251 / 72%);
		color: var(--color-soft-ink);
		font: inherit;
		font-size: 15px;
		line-height: 1.2;
		cursor: pointer;
		transition: border-color 150ms ease;

		> :global(*) {
			align-self: center;
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 1px;
		}

		&:hover {
			border-color: var(--color-sun-red);
			color: var(--color-sun-red-dark);
		}
	}

	.name {
		flex: 1;
		max-width: 180px;
		overflow: hidden;
		font-weight: 500;
		text-align: left;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* The end of the strip. Red when there are words. */
	.count {
		display: grid;
		place-items: center;
		min-width: 32px;
		padding: 0 7px;
	}

	.filled {
		border-color: var(--color-practice-edge);
		color: var(--color-ink);

		.count {
			align-self: stretch;
			background-color: var(--color-sun-red);
			color: var(--color-on-sun-red);
			font-weight: 600;
		}
	}

	@media (min-width: 1024px) {
		ul {
			--row: var(--category-row, calc(28 * var(--u, 1px)));

			row-gap: var(--category-gap, 5px);
			margin-top: calc(4 * var(--u, 1px));
			padding-bottom: 5px;
			scrollbar-width: thin;
			scrollbar-color: var(--color-sun-red) var(--color-practice-line-pale);

			/* Where it can be drawn, a finer line than the thin one of the browser */
			@supports selector(::-webkit-scrollbar) {
				scrollbar-width: auto;
				scrollbar-color: auto;
			}

			&::-webkit-scrollbar {
				height: 5px;
			}

			&::-webkit-scrollbar-track {
				border-radius: 3px;
				background: var(--color-practice-line-pale);
			}

			&::-webkit-scrollbar-thumb {
				border-radius: 3px;
				background: var(--color-sun-red);
			}
		}
	}
</style>
