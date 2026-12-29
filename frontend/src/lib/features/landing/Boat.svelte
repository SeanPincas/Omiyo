<!-- The boatman crossing the lake, and his reflection. `--boat-top` is his place. -->
<script lang="ts">
	import boat from './artwork/boat.webp';
	import Reflection from './Reflection.svelte';

	/** Where the water starts, in percent from the top of the picture */
	const WATER = 62.6;
</script>

<div class="boat">
	<img src={boat} alt="A boatman crossing the lake" style:--water="{100 - WATER}%" />
	<Reflection picture={boat} from={WATER} />
</div>

<style>
	.boat {
		position: absolute;
		z-index: -1;
		left: 9%;
		top: var(--boat-top);
		width: var(--boat);
		aspect-ratio: 900 / 620;
		animation: row 48s ease-in-out infinite alternate;

		@media (min-width: 768px) {
			left: 50%;
		}

		@media (min-width: 1024px) {
			left: 53%;
		}
	}

	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		clip-path: inset(0 0 var(--water) 0);
	}

	@keyframes row {
		from {
			transform: translateX(-16px);
		}
		to {
			transform: translateX(64px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.boat {
			animation: none;
		}
	}
</style>
