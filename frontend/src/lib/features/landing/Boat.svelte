<!-- The boatman crossing the lake. His reflection is cut into thin bands that sway one after another. -->
<script lang="ts">
	import boat from './artwork/boat.webp';

	/** Where the water starts, from the top of the picture */
	const WATER = 62.6;
	const BANDS = 18;
	const HEIGHT = (100 - WATER) / BANDS;
	/** Each band follows the one above it, so the ripple travels down */
	const SECONDS_BETWEEN = 0.34;

	const bands = Array.from({ length: BANDS }, (_, index) => ({
		top: WATER + index * HEIGHT,
		bottom: 100 - WATER - (index + 1) * HEIGHT,
		// Wider away from the boat
		sway: 0.35 + (index / BANDS) * 2.4,
		delay: index * SECONDS_BETWEEN - 30
	}));
</script>

<div class="boat" style:--picture="url({boat})">
	<img src={boat} alt="A boatman crossing the lake" style:--water="{100 - WATER}%" />
	{#each bands as band (band.top)}
		<div
			class="band"
			style:clip-path="inset({band.top}% -5% {band.bottom}% -5%)"
			style:--sway="{band.sway}%"
			style:animation-delay="{band.delay}s"
		></div>
	{/each}
</div>

<style>
	.boat {
		position: absolute;
		z-index: -1;
		left: 9%;
		top: var(--boat-top);
		width: 112px;
		aspect-ratio: 900 / 620;
		animation: row 48s ease-in-out infinite alternate;

		@media (min-width: 768px) {
			left: 50%;
		}

		@media (min-width: 1024px) {
			left: 53%;
			width: calc(0.8 * var(--sun));
		}
	}

	img,
	.band {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	img {
		clip-path: inset(0 0 var(--water) 0);
	}

	.band {
		background: var(--picture) 0 0 / 100% 100%;
		animation: sway 2.1s ease-in-out infinite alternate;
	}

	@keyframes row {
		from {
			transform: translateX(-16px);
		}
		to {
			transform: translateX(64px);
		}
	}

	@keyframes sway {
		from {
			transform: translateX(calc(-1 * var(--sway)));
		}
		to {
			transform: translateX(var(--sway));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.boat,
		.band {
			animation: none;
		}
	}
</style>
