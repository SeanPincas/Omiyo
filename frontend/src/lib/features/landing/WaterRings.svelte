<!-- Rings around something that stands or floats in the water. They fill the positioned element
	around them, start at its edge and grow as they fade. -->
<script lang="ts">
	const RINGS = 3;
</script>

{#each { length: RINGS }, ring (ring)}
	<i aria-hidden="true" style:--ring={ring}></i>
{/each}

<style>
	i {
		--seconds: 7.5s;

		position: absolute;
		inset: 0;
		border: 1.5px solid var(--color-soft-ink);
		border-radius: 50%;
		opacity: 0;
		animation: ring var(--seconds) linear infinite;
		animation-delay: calc(var(--ring) * var(--seconds) / -3);
	}

	@keyframes ring {
		0% {
			transform: scale(0.95);
			opacity: 0;
		}
		18% {
			opacity: 0.42;
		}
		100% {
			transform: scale(1.32);
			opacity: 0;
		}
	}

	/* Still rings, one inside the other */
	@media (prefers-reduced-motion: reduce) {
		i {
			animation: none;
			transform: scale(calc(1.06 + var(--ring) * 0.13));
			opacity: calc(0.34 - var(--ring) * 0.1);
		}
	}
</style>
