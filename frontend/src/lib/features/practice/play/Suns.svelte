<!-- The lives of a game. A sun that goes out swells once. -->
<script lang="ts">
	import { LIVES } from './rules.ts';

	let { lives }: { lives: number } = $props();
</script>

<span role="img" aria-label="{lives} {lives === 1 ? 'life' : 'lives'} left">
	{#each { length: LIVES }, place (place)}<i class={{ out: place >= lives }}></i>{/each}
</span>

<style>
	span {
		display: inline-flex;
		gap: calc(7 * var(--u, 1px));
	}

	i {
		flex: none;
		width: calc(20 * var(--u, 1px));
		height: calc(20 * var(--u, 1px));
		border: 2px solid var(--color-sun-red);
		border-radius: 50%;
		background-color: var(--color-sun-red);
		transition:
			background-color 900ms ease,
			opacity 900ms ease;
	}

	.out {
		background-color: transparent;
		opacity: 0.45;
		animation: go-out 1100ms ease;
	}

	@keyframes go-out {
		35% {
			transform: scale(1.8);
			background-color: var(--color-sun-red);
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.out {
			animation: none;
		}
	}
</style>
