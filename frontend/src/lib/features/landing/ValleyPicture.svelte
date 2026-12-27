<!--
	The valley with its sun and birds. Its lower edge is the shore. It fills the lower end of the
	positioned element around it, which needs `scenery` for its sizes and `isolation: isolate`.
-->
<script lang="ts">
	import sun from './artwork/hero-sun.webp';
	import valleyPhone from './artwork/valley-phone.webp';
	import valley from './artwork/valley.webp';
	import { MediaQuery } from 'svelte/reactivity';
	import Birds from './birds/Birds.svelte';
	import { besideTheSun, besideTheSunOnPhones, SUN_SIZE } from './birds/flock.ts';
	import MovingInk from './movingInk/MovingInk.svelte';

	const phone = new MediaQuery('max-width: 1023px');
	const flock = $derived(phone.current ? besideTheSunOnPhones : besideTheSun);
	const { left, top, width, height } = besideTheSun.area;
</script>

<!-- Asks for the painting first, before the styles are read -->
<svelte:head>
	<link
		rel="preload"
		as="image"
		href={valleyPhone}
		media="(max-width: 767px)"
		fetchpriority="high"
	/>
	<link rel="preload" as="image" href={valley} media="(min-width: 768px)" fetchpriority="high" />
</svelte:head>

<img class="sun" src={sun} alt="" />
<div
	class="birds"
	style:--unit="calc(var(--sun) / {SUN_SIZE})"
	style:--left={left}
	style:--top={top}
	style:--width={width}
	style:--height={height}
>
	<Birds {flock} />
</div>
<MovingInk picture={valley} picturePhone={valleyPhone} />

<style>
	/* Its own picture behind the mountains, so it fits every window. */
	.sun {
		position: absolute;
		z-index: -2;
		left: var(--sun-center);
		bottom: var(--sun-from-shore);
		width: auto;
		height: var(--sun);
		transform: translateX(-50%);
	}

	/* Placed from the middle of the sun */
	.birds {
		position: absolute;
		z-index: -1;
		left: calc(var(--sun-center) + (var(--left) + var(--birds-shift, 0)) * var(--unit));
		bottom: calc(
			var(--sun-from-shore) + var(--sun) / 2 - (var(--top) + var(--height)) * var(--unit)
		);
		width: calc(var(--width) * var(--unit));
		height: calc(var(--height) * var(--unit));
		pointer-events: none;
	}
</style>
