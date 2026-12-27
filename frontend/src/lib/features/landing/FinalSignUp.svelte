<!-- The ground of the painting runs into the ink black footer below it. -->
<script lang="ts">
	import { useClerkContext } from 'svelte-clerk/client';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
	import endingPhone from './artwork/ending-phone.webp';
	import ending from './artwork/ending.webp';
	import Birds from './birds/Birds.svelte';
	import { leftOfTheWords, rightOfTheWords } from './birds/flock.ts';
	import MovingInk from './movingInk/MovingInk.svelte';

	const clerk = useClerkContext();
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
	<div class="land">
		<!-- Its lowest part is black ground, so the scrollbar turns red there -->
		<div class="mountains" data-ink-from="0.86">
			<MovingInk show="ending" picture={ending} picturePhone={endingPhone} />
		</div>
	</div>
</section>

<style>
	section {
		/* Words at the top, and the land takes all the room below them */
		--section-place: stretch;
		/* The slim footer is in view with it at the end of the page */
		--section-height: min(100svh - var(--header) - 60px, 920px);

		grid-template-rows: auto minmax(clamp(230px, 36svh, 420px), 1fr);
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
		The mountain under the words is 47% down the painting. So the land starts just below the words,
		and the painting is taller than the land: its side peaks rise beside the words.
	*/
	.land {
		--under-words: 0.47;

		position: relative;
		margin-top: var(--space-3);
	}

	.mountains {
		position: absolute;
		inset: auto 0 0;
		height: calc(100% / (1 - var(--under-words)));
		/* Black behind the black ground, so no gap shows while the window changes size */
		background: linear-gradient(var(--color-ink), var(--color-ink)) 0 100% / 100% 6% no-repeat;
	}

	@media (min-width: 1024px) {
		section {
			padding-top: var(--section-space);
		}

		h2 {
			max-width: 13em;
			margin-bottom: var(--space-4);
			font-size: clamp(34px, min(3.4vw, 6.4svh), 60px);
		}
	}
</style>
