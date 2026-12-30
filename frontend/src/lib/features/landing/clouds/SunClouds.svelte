<!--
	The clouds around the sun of the valley, or their reflection in the lake. The element around them
	needs `scenery` for its sizes and `isolation: isolate`.
-->
<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import Clouds from './Clouds.svelte';
	import { aboveTheSun, aroundTheSun } from './skies.ts';

	let { mirrored = false }: { mirrored?: boolean } = $props();

	const phone = new MediaQuery('max-width: 767px');
	const sky = $derived(phone.current ? aboveTheSun : aroundTheSun);
</script>

<div class={['clouds', { mirrored }]}><Clouds {sky} rippling={mirrored} /></div>

<style>
	/* Placed from the middle of the sun, in sizes of the sun */
	.clouds {
		--left: -2.5;
		--low: -0.55;
		--wide: 4.4;
		--high: 1.9;

		position: absolute;
		z-index: -2;
		left: calc(var(--sun-center) + var(--left) * var(--sun));
		bottom: calc(var(--sun-from-shore) + var(--low) * var(--sun));
		width: calc(var(--wide) * var(--sun));
		height: calc(var(--high) * var(--sun));
		color: rgb(36 35 33 / 11%);
	}

	/* As far below the shore as the clouds are above it */
	.mirrored {
		z-index: -1;
		top: calc(var(--sun-from-shore) + var(--low) * var(--sun));
		bottom: auto;
		transform: scaleY(-1);
	}

	@media (max-width: 767px) {
		.clouds {
			--left: -0.5;
			--low: 1.02;
			--wide: 1.1;
			--high: 0.56;
		}
	}

	/* The smallest phones have no open sky left */
	@media (max-width: 359px) {
		.clouds {
			display: none;
		}
	}
</style>
