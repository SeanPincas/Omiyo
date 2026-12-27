<!-- All categories with how many words they have. The same modal adds and changes them. -->
<script lang="ts">
	import { AddIcon } from '#lib/components/ui/appIcons.ts';
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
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
					<span class="mark">
						<Icon icon={categoryIcon(category.icon)} size={26} />
						<span class="count">{counts[category.id] ?? 0}</span>
					</span>
					<span class="name">{category.name}</span>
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

	ul {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
		gap: 2px 0;
		margin: 2px 0 0;
		padding: 0;
		list-style: none;

		@media (min-width: 1024px) {
			grid-template-columns: repeat(5, minmax(0, 1fr));
		}
	}

	li button {
		display: grid;
		justify-items: center;
		align-content: start;
		width: 100%;
		height: 100%;
		padding: calc(5 * var(--u, 1px)) 0;
		line-height: 1.2;

		&:hover {
			background-color: rgb(255 255 255 / 70%);
		}
	}

	.name {
		max-width: 100%;
		margin-top: 2px;
		font-size: max(15px, calc(15 * var(--u, 1px)));
		font-weight: 500;
		letter-spacing: -0.01em;
		overflow-wrap: break-word;
	}

	/* The number stands beside the icon, and the icon stays in the middle */
	.mark {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 6px;
		width: 100%;
	}

	.mark > :global(.icon) {
		grid-column: 2;
	}

	.count {
		text-align: left;
		color: var(--color-soft-ink);
		font-size: 15px;
	}
</style>
