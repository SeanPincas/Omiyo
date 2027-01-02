<!-- A gold drawing on black lacquer, with gold dust around it -->
<script module lang="ts">
	/** The same dust on every lid. It gets thicker to the right. */
	const dust = Array.from({ length: 90 }, (_, grain) => {
		const x = (grain * 137.5) % 420;
		return {
			x,
			y: (grain * 89.3) % 320,
			size: 0.5 + ((grain * 7) % 13) / 10,
			strength: (x / 420) * 0.6
		};
	});
</script>

<script lang="ts">
	import type { Practice } from './games.ts';

	let { drawing: Drawing }: Pick<Practice, 'drawing'> = $props();
</script>

<svg viewBox="0 0 420 320" aria-hidden="true">
	{#each dust as { x, y, size, strength }, grain (grain)}
		<circle class="dust" cx={x} cy={y} r={size} opacity={strength} />
	{/each}
	<g lang="ja"><Drawing /></g>
</svg>

<style>
	svg {
		overflow: visible;
		color: var(--color-gold);
	}

	.dust {
		fill: currentColor;
	}

	g {
		fill: none;
		stroke: currentColor;
		stroke-width: 2.2;
		stroke-linejoin: round;

		:global(text) {
			stroke: none;
			font-family: var(--font-japanese);
			font-weight: 300;
			text-anchor: middle;
		}

		:global(.english) {
			font-family: var(--font-english);
			font-weight: 400;
		}
	}
</style>
