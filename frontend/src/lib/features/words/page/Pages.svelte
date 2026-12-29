<!-- Moves through the pages of a long list. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
	import { queryAddress, type WordQuery } from '../wordQuery.ts';

	let { query, last }: { query: WordQuery; last: number } = $props();

	const to = (page: number) => resolve('/(app)/words') + queryAddress(query, { page });
</script>

<nav aria-label="Pages">
	<span>
		{#if query.page > 1}<Button kind="secondary" href={to(query.page - 1)}>Back</Button>{/if}
	</span>
	<p>Page {query.page} of {last}</p>
	<span>
		{#if query.page < last}<Button kind="secondary" href={to(query.page + 1)}>Next</Button>{/if}
	</span>
</nav>

<style>
	nav {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: var(--space-4);
		margin-top: var(--space-6);

		span:last-child {
			justify-self: end;
		}
	}
</style>
