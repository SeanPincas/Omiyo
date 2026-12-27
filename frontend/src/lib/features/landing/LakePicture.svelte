<!--
	The lake that mirrors ValleyPicture.svelte, with ripples and the boat. Its upper edge is the
	shore. It fills the upper end of the positioned element around it, which needs `scenery` for its
	sizes, `--boat-top` for the boat's place and `isolation: isolate`.
-->
<script lang="ts">
	import lakePhone from './artwork/lake-phone.webp';
	import lake from './artwork/lake.webp';
	import ripples from './artwork/ripples.webp';
	import sunReflection from './artwork/sun-reflection-phone.webp';
	import Boat from './Boat.svelte';
	import MovingInk from './movingInk/MovingInk.svelte';
</script>

<MovingInk mirrored picture={lake} picturePhone={lakePhone} />
<img class="sun" src={sunReflection} alt="" fetchpriority="low" />
<div class="glints" style:--ripples="url({ripples})">
	<div class="glint"></div>
	<div class="glint glint-slow"></div>
</div>
<Boat />

<style>
	.glints,
	.sun {
		position: absolute;
		z-index: -1;
	}

	.glints {
		top: 0;
		left: 0;
		width: 100%;
		overflow: hidden;
		height: var(--land);
		/* Fades into the page, with no hard edge */
		mask-image: linear-gradient(#000 84%, transparent 99%);
	}

	.sun {
		left: var(--sun-center);
		top: var(--sun-from-shore);
		height: var(--sun);
		transform: translateX(-50%);
	}

	.glint {
		--tile: calc(var(--land) * 1.0667);

		/* One picture taller and wider than the lake, so it slides without showing an end */
		position: absolute;
		top: calc(-1 * var(--land));
		left: 0;
		width: calc(100% + var(--tile));
		height: calc(2 * var(--land));
		background: var(--ripples) 0 0 / var(--tile) var(--land);
		/* Sideways, and down from the shore at the same time */
		animation:
			drift 46s linear infinite,
			roll 170s linear infinite;
	}

	.glint-slow {
		opacity: 0.75;
		background-position: calc(0.4 * var(--tile)) calc(0.3 * var(--land));
		animation:
			drift 30s linear infinite reverse,
			roll 125s linear infinite;
	}

	@keyframes drift {
		to {
			transform: translateX(calc(-1 * var(--tile)));
		}
	}

	@keyframes roll {
		to {
			translate: 0 var(--land);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.glint {
			animation: none;
		}
	}
</style>
