<!-- The ground of the painting runs into the ink black footer below it. -->
<script lang="ts">
	import { useClerkContext } from 'svelte-clerk/client';
	import { resolve } from '$app/paths';
	import { MediaQuery } from 'svelte/reactivity';
	import Button from '#lib/components/ui/Button.svelte';
	import endingPhone from './artwork/ending-phone.webp';
	import ending from './artwork/ending.webp';
	import Birds from './birds/Birds.svelte';
	import { leftOfTheWords, rightOfTheWords } from './birds/flock.ts';
	import Clouds from './clouds/Clouds.svelte';
	import { beforeTheMountains, behindTheMountains, underTheWords } from './clouds/skies.ts';
	import MovingInk from './movingInk/MovingInk.svelte';

	const clerk = useClerkContext();
	const wide = new MediaQuery('min-width: 1024px');
	const signedIn = $derived(!!clerk.auth.userId);
</script>

<section aria-labelledby="final-title">
	<div class="birds left"><Birds flock={leftOfTheWords} /></div>
	<div class="birds right"><Birds flock={rightOfTheWords} /></div>
	<div class="page-width words">
		<h2 id="final-title">Start collecting the Japanese you remember.</h2>
		{#if signedIn}
			<Button large href={resolve('/(app)/home')}>Open your Omiyo journal</Button>
		{:else}
			<Button large href={resolve('/(public)/signin?register')}>Create your Omiyo journal</Button>
			<p>
				Already have an account?
				<a href={resolve('/(public)/signin')}>Log in</a>
			</p>
		{/if}
	</div>
	<!-- Its lowest part is black ground, so the scrollbar turns red there -->
	<div class="mountains" data-ink-from="0.86">
		<div class="behind"><Clouds sky={wide.current ? behindTheMountains : underTheWords} /></div>
		<MovingInk show="ending" picture={ending} picturePhone={endingPhone} />
		{#if wide.current}<div class="before"><Clouds sky={beforeTheMountains} /></div>{/if}
	</div>
</section>

<style>
	section {
		/* Words at the top, and the land takes all the room below them */
		--section-place: stretch;
		/* The slim footer is in view with it at the end of the page */
		--section-height: min(100svh - var(--header) - 60px, 920px);

		/* The land under the words */
		grid-template-rows: auto minmax(clamp(310px, 40svh, 440px), 1fr);
		position: relative;
		overflow: hidden;
		padding-top: clamp(64px, 7vw, 110px);
		text-align: center;
	}

	/* The painting reaches up behind the words, and must not take their clicks */
	.words {
		position: relative;
		z-index: 1;
		display: grid;
		justify-items: center;
		gap: var(--space-3);
	}

	h2 {
		max-width: 820px;
		margin-bottom: var(--space-5);
		font-size: clamp(36px, 4.6vw, 64px);
		line-height: 1.1;
	}

	a {
		display: inline-block;
		padding: 10px 0;
		color: inherit;
		text-underline-offset: 5px;
	}

	a:hover {
		color: var(--color-sun-red-dark);
	}

	a:focus-visible {
		outline: 2px solid var(--color-sun-red);
		outline-offset: 3px;
	}

	/* In the open sky between the tall peaks and the words */
	.birds {
		--from-edge: 21%;

		position: absolute;
		z-index: 1;
		top: 4px;
		width: 40vw;
		aspect-ratio: 460 / 230;
		pointer-events: none;

		@media (min-width: 768px) {
			--from-edge: 15%;

			top: 5%;
			width: 27vw;
		}

		@media (min-width: 1024px) {
			--from-edge: 24%;

			top: 3%;
			width: 18.5vw;
		}
	}

	.left {
		left: var(--from-edge);
		transform: translateX(-50%);
	}

	.right {
		right: var(--from-edge);
		transform: translateX(50%);
	}

	/*
		From just under the header to the footer, so the peaks stay whole. It does not depend on the
		words, which are shorter for someone who is signed in. The mountain under the words is 47% down
		the painting. A part of the black ground lies below the edge.
	*/
	.mountains {
		position: absolute;
		z-index: 0;
		inset: var(--space-4) 0 calc(-1 * var(--ground-below));
		--ground-below: clamp(20px, 6svh, 56px);
		/* Black behind the black ground, so no gap shows while the window changes size */
		background: linear-gradient(var(--color-ink), var(--color-ink)) 0 100% / 100%
			calc(var(--ground-below) + 3%) no-repeat;
	}

	.behind,
	.before {
		position: absolute;
		inset: 0;
		z-index: -2;
		color: rgb(36 35 33 / 12%);
	}

	/* Mist in the tone of the paper */
	.before {
		z-index: 0;
		color: rgb(from var(--color-old-white) r g b / 62%);
	}

	@media (min-width: 1024px) {
		section {
			/* Short windows: the title stays in view */
			grid-template-rows: auto minmax(clamp(230px, 36svh, 440px), 1fr);
			padding-top: var(--section-space);
		}

		h2 {
			max-width: 13em;
			margin-bottom: var(--space-4);
			font-size: clamp(34px, min(3.4vw, 6.4svh), 60px);
		}
	}
</style>
