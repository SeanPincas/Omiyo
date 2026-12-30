<!--
	The clouds in the sky of the valley, or their reflection in the lake. The element around them
	needs `scenery` for its sizes and `isolation: isolate`.
-->
<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import Clouds from './Clouds.svelte';
	import { overTheValley, overTheValleyOnPhones } from './skies.ts';

	let { mirrored = false }: { mirrored?: boolean } = $props();

	const phone = new MediaQuery('max-width: 767px');
	const sky = $derived(phone.current ? overTheValleyOnPhones : overTheValley);
</script>

<div class={['clouds', { mirrored }]}><Clouds {sky} rippling={mirrored} /></div>

<style>
	/* As wide as the page. How low and how high is counted from the sun, in sizes of the sun. */
	.clouds {
		--low: -0.55;
		--high: 1.9;

		position: absolute;
		z-index: -2;
		left: 0;
		bottom: calc(var(--sun-from-shore) + var(--low) * var(--sun));
		width: 100%;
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
			--low: 1.02;
			--high: 3.05;
		}
	}
</style>
