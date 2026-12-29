<!-- All categories with how many words they have. The same modal adds and changes them. -->
<script lang="ts">
	import { AddIcon } from '#lib/components/ui/appIcons.ts';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Category } from '#lib/types/backend.ts';
	import CategoryModal from './CategoryModal.svelte';
	import { withSoftHyphen } from './softHyphen.ts';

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
		<button type="button" class="add" onclick={() => (editing = 'new')}>
			<span><Icon icon={AddIcon} size={20} /></span>Add category
		</button>
	</div>
	<ul>
		{#each categories as category (category.id)}
			<li>
				<button
					type="button"
					aria-label="Edit {category.name}, {counts[category.id] ?? 0} words"
					onclick={() => (editing = category)}
				>
					<Icon icon={categoryIcon(category.icon)} size={18} />
					<span class="name">{withSoftHyphen(category.name)}</span>
					<span class="count">{counts[category.id] ?? 0}</span>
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
	}

	button {
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}
	}

	.add {
		display: flex;
		align-items: center;
		gap: 7px;
		padding: 0;
		color: var(--color-sun-red);
		font-weight: 600;

		&:hover {
			color: var(--color-sun-red-dark);
		}

		span {
			display: grid;
			place-items: center;
			width: 30px;
			height: 30px;
			border: 1.5px dashed;
			border-radius: 50%;
		}
	}

	/* The columns are as wide as their longest name, so all lines start neatly under each other */
	ul {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, auto));
		justify-content: space-between;
		gap: 2px var(--space-2);
		margin: calc(4 * var(--u, 1px)) 0 0;
		padding: 0;
		list-style: none;
	}

	li button {
		display: flex;
		align-items: center;
		gap: 4px;
		width: 100%;
		min-height: var(--category-row, calc(32 * var(--u, 1px)));
		padding: 0;
		font-size: 15px;
		line-height: 1.2;
		text-align: left;

		&:hover {
			color: var(--color-sun-red-dark);
		}
	}

	.name {
		overflow: hidden;
		font-weight: 500;
		letter-spacing: -0.01em;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.count {
		color: var(--color-soft-ink);
	}

	/* Phones and tablets: five tiles in a row, the icon and the count above the name */
	@media (max-width: 1023px) {
		section {
			container-type: inline-size;
		}

		ul {
			grid-template-columns: repeat(5, minmax(0, 1fr));
			gap: var(--space-2) 4px;
			margin-top: var(--space-2);
		}

		li button {
			grid-template-columns: 1fr 1fr;
			column-gap: 3px;
			display: grid;
			align-content: start;
			height: 100%;
			min-height: 48px;
			padding: 6px 0;
			text-align: center;
		}

		/* The smallest letters of the page, because "Transportation" has a fifth of a phone */
		.name {
			grid-column: 1 / -1;
			grid-row: 2;
			justify-self: center;
			max-width: 100%;
			font-size: clamp(10.5px, 3.35cqi, 15px);
			letter-spacing: -0.02em;
			line-height: 1.15;
			padding-bottom: 0.15em; /* Room for the tails of g and y */
			hyphens: manual;
			overflow-wrap: anywhere;
			white-space: normal;
		}

		li button > :global(:first-child) {
			justify-self: end;
		}

		.count {
			justify-self: start;
			font-size: 13px;
		}
	}
</style>
