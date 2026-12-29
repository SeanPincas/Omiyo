<!--
	The painted mountains, with ink that flows along their edges like mist in the wind.
	A still picture shows first. It stays when someone prefers less motion or the device is slow.
	Hero.svelte shows the valley, Lake.svelte the same valley mirrored, and FinalSignUp.svelte the
	mountains at the end of the page.
-->
<script lang="ts">
	import { prefersReducedMotion } from 'svelte/motion';
	import { MediaQuery } from 'svelte/reactivity';
	import endingRidges from './ending-ridges.bin?url';
	import endingTreesPhone from './ending-trees-phone.webp';
	import endingTrees from './ending-trees.webp';
	import { flowInk } from './flow.ts';
	import { ending, valley } from './mountains.ts';
	import ridgesPhone from './ridges-phone.bin?url';
	import ridges from './ridges.bin?url';
	import treesPhone from './trees-phone.webp';
	import trees from './trees.webp';

	const paintings = {
		valley: {
			painting: valley,
			large: { ridges, trees },
			phone: { ridges: ridgesPhone, trees: treesPhone }
		},
		ending: {
			painting: ending,
			large: { ridges: endingRidges, trees: endingTrees },
			phone: { ridges: endingRidges, trees: endingTreesPhone }
		}
	};

	type Props = {
		show?: keyof typeof paintings;
		picture: string;
		picturePhone: string;
		mirrored?: boolean;
	};

	let { show = 'valley', picture, picturePhone, mirrored = false }: Props = $props();

	const phone = new MediaQuery('max-width: 767px');
	let still: HTMLImageElement;
	let flowing = $state(false);

	const flow = (canvas: HTMLCanvasElement) => {
		const { painting, large, phone: small } = paintings[show];
		const stop = flowInk(canvas, {
			still,
			painting,
			artwork: phone.current ? small : large,
			mirrored,
			onflowing: (now) => (flowing = now)
		});
		return () => {
			flowing = false;
			stop();
		};
	};
</script>

<div class={['painting', show, { mirrored, flowing }]}>
	<picture>
		<source media="(min-width: 768px)" srcset={picture} />
		<img
			bind:this={still}
			src={picturePhone}
			alt=""
			fetchpriority={mirrored || show === 'ending' ? 'low' : 'high'}
			loading={show === 'ending' ? 'lazy' : undefined}
		/>
	</picture>
	{#if !prefersReducedMotion.current}
		<!-- A new canvas when the phone painting changes to the large one -->
		{#key phone.current}
			<canvas {@attach flow} aria-hidden="true"></canvas>
		{/key}
	{/if}
</div>

<style>
	/* The shore is where the hero ends and the lake begins. */
	.painting {
		position: absolute;
		z-index: -1;
		left: 0;
		bottom: 0;
		width: 100%;
		height: var(--land);
	}

	/* Its place comes from FinalSignUp.svelte */
	.ending {
		--across: 45%;

		height: 100%;
	}

	.mirrored {
		top: 0;
		bottom: auto;

		/* Fades into the page, with no hard edge. Paper on top, because a mask over a moving
		   picture is slow. */
		&::after {
			content: '';
			position: absolute;
			inset: 84% 0 -1px;
			background: linear-gradient(
				rgb(from var(--color-old-white) r g b / 0%),
				var(--color-old-white) 94%
			);
		}
	}

	img,
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		transition: opacity 0.8s ease;
	}

	img {
		object-fit: cover;
		object-position: var(--across, 72%) 0;

		@media (min-width: 1024px) {
			object-fit: fill;
		}
	}

	canvas {
		opacity: 0;
	}

	.flowing {
		img {
			opacity: 0;
		}

		canvas {
			opacity: 1;
		}
	}
</style>
