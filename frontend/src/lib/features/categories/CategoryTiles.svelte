<!-- Picks one category from tiles with its icon and number of words, or all of them. -->
<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { CategoryFilter } from './categoryFilters.ts';
	import { withSoftHyphen } from './softHyphen.ts';

	let { filters, chosen = $bindable() }: { filters: CategoryFilter[]; chosen?: number } = $props();

	const name = $props.id();
</script>

<fieldset>
	<legend>Category</legend>
	<div class="tiles">
		{#each filters as filter (filter.id)}
			<label class={[!filter.count && 'empty']}>
				<input
					type="radio"
					{name}
					aria-label="{filter.name}, {filter.count} words"
					checked={filter.id === chosen}
					onchange={() => (chosen = filter.id)}
				/>
				<span class="count">{filter.count}</span>
				<Icon icon={filter.icon} size={23} />
				<span class="name">{withSoftHyphen(filter.name)}</span>
			</label>
		{/each}
	</div>
</fieldset>

<style>
	fieldset {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		margin-bottom: var(--space-2);
		padding: 0;
		font-weight: 600;
	}

	.tiles {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(max(76px, 25% - 8px), 1fr));
		gap: var(--space-2);
	}

	label {
		position: relative;
		container-type: inline-size;
		display: grid;
		place-items: center;
		align-content: center;
		gap: 5px;
		min-height: 74px;
		padding: 10px 1px 4px;
		border: 1px solid var(--color-tile-line);
		border-radius: var(--radius);
		text-align: center;
		cursor: pointer;

		&:has(:checked) {
			border-color: var(--color-sun-red);
			background-color: var(--color-sun-red);
			color: var(--color-on-sun-red);
		}

		&:has(:focus-visible) {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}
	}

	/* Still there for the keyboard and screen readers */
	input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}

	.name {
		max-width: 100%;
		font-size: clamp(11px, 17cqi, 15px);
		line-height: 1.1;
		hyphens: manual;
		overflow-wrap: anywhere;
	}

	.count {
		position: absolute;
		top: 3px;
		right: 7px;
		font-size: 14px;
		line-height: 1.2;
	}

	.empty:not(:has(:checked)) {
		color: var(--color-faded-ink);
	}
</style>
