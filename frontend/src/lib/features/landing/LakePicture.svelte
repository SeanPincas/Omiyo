<!--
	The lake that mirrors ValleyPicture.svelte, with ripples and the boat. Its upper edge is the
	shore. It fills the upper end of the positioned element around it, which needs `scenery` for its
	sizes, `--boat-top` for the boat's place and `isolation: isolate`.
-->
<script lang="ts">
	import lakePhone from './artwork/lake-phone.webp';
	import lake from './artwork/lake.webp';
	import sunReflection from './artwork/sun-reflection-phone.webp';
	import SunClouds from './clouds/SunClouds.svelte';
	import Boat from './Boat.svelte';
	import Glints from './Glints.svelte';
	import MovingInk from './movingInk/MovingInk.svelte';
</script>

<MovingInk mirrored picture={lake} picturePhone={lakePhone} />
<img class="sun" src={sunReflection} alt="" fetchpriority="low" />
<SunClouds mirrored />
<div class="glints"><Glints fadeOut={[0.84, 0.99]} /></div>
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
		height: var(--land);
	}

	.sun {
		left: var(--sun-center);
		top: var(--sun-from-shore);
		height: var(--sun);
		transform: translateX(-50%);
	}
</style>
