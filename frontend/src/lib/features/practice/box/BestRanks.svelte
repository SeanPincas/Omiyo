<!-- For each game the best rank, and the category that goes best. Two columns, because they are not about the
	same game: the best rank can come from any category. -->
<script lang="ts">
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { PracticeStats } from '#lib/types/backend.ts';
	import { gameName } from '../games.ts';
	import RankBlossom from '../RankBlossom.svelte';

	let { best }: { best: PracticeStats['best'] } = $props();
</script>

<table>
	<thead>
		<tr>
			<th scope="col">Game</th>
			<th scope="col">Rank</th>
			<th scope="col">Category</th>
		</tr>
	</thead>
	<tbody>
		{#each best as { game, rank, category, category_icon } (game)}
			<tr>
				<th scope="row">{gameName(game)}</th>
				<td class="rank"><RankBlossom {rank} /></td>
				<td>
					{#if category}
						<span class="category">
							<Icon icon={categoryIcon(category_icon)} size={18} />
							{category}
						</span>
					{:else}
						<span class="none">{rank ? '–' : 'Not played yet'}</span>
					{/if}
				</td>
			</tr>
		{/each}
	</tbody>
</table>

<style>
	table {
		--blossom: max(28px, calc(32 * var(--u)));

		flex: 1;
		width: 100%;
		border-collapse: collapse;
		font-size: max(15px, calc(16.5 * var(--u)));
		line-height: 1.15;
	}

	th,
	td {
		padding: calc(1.5 * var(--u)) 0;
		font-weight: 400;
		text-align: left;
	}

	thead th {
		height: 1.6em;
		padding-bottom: calc(4 * var(--u));
		border-bottom: 1px solid var(--edge);
		color: var(--color-on-lacquer-faded);
		font-size: var(--text-less);
	}

	tbody th {
		white-space: nowrap;
	}

	th:nth-child(2) {
		text-align: center;
	}

	.rank {
		width: calc(var(--blossom) + 1.6em);

		:global(> span) {
			margin: 0 auto;
		}
	}

	.category {
		display: flex;
		align-items: center;
		gap: calc(8 * var(--u));

		:global(svg) {
			flex: none;
			color: var(--color-gold);
		}
	}

	.none {
		color: var(--color-on-lacquer-faded);
		font-size: var(--text-less);
	}

	/* No room to spare: the names are enough */
	@media (max-width: 359px), (min-width: 768px) and (max-width: 899px) {
		.category :global(svg) {
			display: none;
		}

		tbody th {
			white-space: normal;
		}
	}
</style>
