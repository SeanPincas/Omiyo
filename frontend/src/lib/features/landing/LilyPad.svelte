<!--
	A black lily pad on the water, with something written on it and rings and its reflection around
	it. It is as wide as the element around it. `shown` lets the writing and the rings appear.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import FadingInk from '#lib/components/ui/FadingInk.svelte';
	import Reflection from './Reflection.svelte';
	import WaterRings from './WaterRings.svelte';

	interface Props {
		picture: string;
		shown: boolean;
		/** What the children show */
		written: unknown;
		children: Snippet;
	}

	let { picture, shown, written, children }: Props = $props();
</script>

<div class={['pad', { shown }]}>
	<div class="rings"><WaterRings /></div>
	<div class="mirrored"><Reflection {picture} from={48} fade={[66, 93]} /></div>
	<div class="floating">
		<img src={picture} alt="" width="800" height="400" loading="lazy" />
		<!-- Only an example of what the text beside the pad says -->
		<div class="writing" aria-hidden="true">
			<FadingInk {written}>{@render children()}</FadingInk>
		</div>
	</div>
</div>

<style>
	.pad {
		position: relative;
		isolation: isolate;
		container-type: inline-size;
		aspect-ratio: 2;
	}

	.rings {
		position: absolute;
		z-index: -1;
		inset: 8% 1% 0;
		opacity: 0;
	}

	.shown .rings {
		opacity: 1;
	}

	/* A flat leaf mirrors only its near edge, just under itself */
	.mirrored {
		position: absolute;
		z-index: -1;
		inset: 0;
		opacity: 0.42;
		transform: translateY(13%) scaleX(0.985);
	}

	.floating {
		height: 100%;
		animation: float 6s ease-in-out infinite alternate;
		animation-delay: var(--float-delay, 0s);
	}

	@keyframes float {
		from {
			transform: translateY(-1.5px) rotate(-0.35deg);
		}
		to {
			transform: translateY(2.5px) rotate(0.45deg);
		}
	}

	img {
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 9px 8px rgb(36 35 33 / 26%));
	}

	.writing {
		position: absolute;
		inset: 8% 14% 12%;
		--color-kana: var(--color-sun-red-pale);
		--letter-shadow: #000; /* Darker than the leaf, so its veins never cross the writing */

		color: var(--color-on-ink);

		:global(svg) {
			filter: drop-shadow(0 0 5px rgb(0 0 0 / 60%));
		}
		opacity: 0;
		transition: opacity 1.2s ease-in-out;
	}

	.shown .writing {
		opacity: 1;
	}

	@media (prefers-reduced-motion: reduce) {
		.floating {
			animation: none;
		}

		.writing {
			transition: none;
		}
	}
</style>
