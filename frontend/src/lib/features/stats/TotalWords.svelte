<!-- How many words there are, and the categories with the most of them. -->
<script lang="ts">
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import MoreLink from '#lib/components/ui/MoreLink.svelte';
	import type { Category, Progress } from '#lib/types/backend.ts';

	interface Props {
		progress: Progress;
		categories: Category[];
		/** Words per category ID. */
		counts: Record<number, number>;
	}

	let { progress, categories, counts }: Props = $props();

	const TOP = 5;

	let showsAll = $state(false);
	const used = $derived(
		categories
			.map((category) => ({ ...category, count: counts[category.id] ?? 0 }))
			.filter(({ count }) => count > 0)
			.sort((a, b) => b.count - a.count)
	);
	const most = $derived(used[0]?.count ?? 1);
	const hidden = $derived(used.length - TOP);
</script>

<section>
	<div>
		<h3>Total words</h3>
		<p class="total" style:--digits={Math.max(String(progress.total_words).length, 3)}>
			{progress.total_words}
		</p>
		<p class="week"><strong>+{progress.words_this_week}</strong> this week</p>
	</div>

	<div>
		{#if used.length}
			<ul>
				{#each showsAll ? used : used.slice(0, TOP) as { id, name, icon, count } (id)}
					<li>
						<Icon icon={categoryIcon(icon)} size={18} />
						<span class="name">{name}</span>
						<span class="bar"><i style:width="{(count / most) * 100}%"></i></span>
						<span class="count">{count}</span>
					</li>
				{/each}
			</ul>
			{#if hidden > 0}
				<MoreLink expanded={showsAll} onclick={() => (showsAll = !showsAll)}>
					{#if showsAll}Show fewer{:else}{hidden} more {hidden === 1
							? 'category'
							: 'categories'}{/if}
				</MoreLink>
			{/if}
		{:else}
			<p class="empty">The categories you use most will show here.</p>
		{/if}
	</div>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: clamp(20px, calc(34 * var(--u)), 48px);
		align-items: center;
		min-height: calc(168 * var(--u));
	}

	.total {
		margin-left: -0.04em;
		font-size: calc(330 * var(--u) / var(--digits));
		font-weight: 500;
		letter-spacing: -0.05em;
		line-height: 1.02;
	}

	.week,
	.empty {
		color: var(--color-faded-ink);
	}

	strong {
		color: var(--color-sun-red);
	}

	ul {
		display: grid;
		grid-template-columns: 18px fit-content(9em) minmax(40px, 1fr) auto;
		column-gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-column: 1 / -1;
		grid-template-columns: subgrid;
		align-items: center;
		min-height: calc(28 * var(--u));
	}

	.name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	i {
		display: block;
		height: calc(9 * var(--u));
		border-radius: 0 4px 4px 0;
		background-color: var(--color-ink);
	}

	.count {
		font-weight: 500;
		text-align: right;
	}
</style>
