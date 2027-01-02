<!-- One cherry blossom inside an <svg>, around 0,0 and 44 wide -->
<script lang="ts">
	import { openPetals, type Rank } from './ranks.ts';

	let { rank, middle = 3.6 }: { rank: Rank | null; middle?: number } = $props();

	const open = $derived(openPetals(rank));
</script>

{#each { length: 5 }, petal (petal)}
	<path
		class={{ open: petal < open }}
		d="M0 0C-9-6-9-17-3-20L0-17L3-20C9-17 9-6 0 0Z"
		transform="rotate({petal * 72})"
	/>
{/each}
<circle r={middle} />

<style>
	path {
		fill: var(--color-petal-empty);
		stroke: var(--color-petal-edge);
	}

	.open {
		fill: var(--color-petal);
	}

	circle {
		fill: var(--blossom-middle, var(--color-sun-red));
	}
</style>
