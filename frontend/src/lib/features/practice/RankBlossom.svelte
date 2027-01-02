<!-- A blossom with the letter of the rank in its middle -->
<script lang="ts">
	import Blossom from './Blossom.svelte';
	import type { Rank } from './ranks.ts';

	let { rank }: { rank: Rank | null } = $props();
</script>

<span role="img" aria-label={rank ? `Rank ${rank}` : 'Not played yet'}>
	<svg viewBox="-22 -22 44 44" aria-hidden="true"><Blossom {rank} middle={9.5} /></svg>
	{rank ?? ''}
</span>

<style>
	span {
		--blossom-middle: var(--color-petal-empty);

		position: relative;
		isolation: isolate;
		display: grid;
		flex: none;
		place-items: center;
		width: var(--blossom, 43px);
		height: var(--blossom, 43px);
		color: var(--color-sun-red-dark);
		font-size: calc(var(--blossom, 43px) * 0.42);
		font-weight: 600;
	}

	svg {
		position: absolute;
		z-index: -1;
		inset: 0;
		overflow: visible;
	}
</style>
