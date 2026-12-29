<!--
	The sign-in page. The painting is one tall picture: logging in looks at the valley, and creating
	an account glides down to the lake that mirrors it. The form hangs in front of it on a scroll,
	which stays in its place and is rolled up while the painting moves. The words beside it are part of the painting and move with it.
-->
<script lang="ts">
	import LakePicture from '#lib/features/landing/LakePicture.svelte';
	import ValleyPicture from '#lib/features/landing/ValleyPicture.svelte';
	import { ROLL_TIME } from '#lib/components/ui/rollTime.ts';
	import { GLIDE_TIME } from './rollingForm.svelte.ts';
	import SignInCard from './SignInCard.svelte';
	import SignInWords from './SignInWords.svelte';

	interface Props {
		creating: boolean;
		/** Where to go after signing in */
		next: string;
		askedToSignIn: boolean;
		onswitch: (creating: boolean) => void;
	}

	let { creating, next, askedToSignIn, onswitch }: Props = $props();
</script>

<div class="page scenery" style:--roll="{ROLL_TIME}ms" style:--glide="{GLIDE_TIME}ms">
	<div class="window">
		<div class={['tall-picture', { creating }]}>
			<div class="upper">
				<div aria-hidden="true"><ValleyPicture /></div>
				<SignInWords current={!creating} subtitle="Welcome back to your words.">
					Pick up where you left off, at your own pace.
				</SignInWords>
			</div>
			<div class="lower">
				<div aria-hidden="true"><LakePicture /></div>
				<SignInWords low current={creating} subtitle="Your journal begins with one word.">
					Write down the Japanese you meet each day.
				</SignInWords>
			</div>
		</div>
	</div>

	<main class="page-width">
		<SignInCard {creating} {next} {askedToSignIn} {onswitch} glide={GLIDE_TIME} />
	</main>
</div>

<style>
	.page {
		position: relative;
		isolation: isolate;
	}

	/* Stays still when a short window scrolls the form */
	.window {
		position: fixed;
		z-index: -1;
		inset: 0;
		overflow: hidden;
	}

	/* The valley above and the lake below it, each as tall as the window */
	.tall-picture {
		height: 200%;
		/* First the scroll rolls up, then the painting moves */
		transition: transform var(--glide) var(--roll) cubic-bezier(0.62, 0.02, 0.2, 1);

		&.creating {
			transform: translateY(-50%);
		}
	}

	.upper,
	.lower {
		position: relative;
		isolation: isolate;
		height: 50%;
	}

	.lower {
		--boat-top: calc(var(--sun-from-shore) + 26px);
	}

	main {
		display: grid;
		align-items: center;
		justify-content: center;
		min-height: 100svh;
		padding-block: clamp(8px, 1.6svh, 24px);
	}

	@media (min-width: 768px) {
		.lower {
			--boat-top: calc(var(--sun-from-shore) - 90px);
		}
	}

	/* The scroll stands at the left, and leaves the words and the sun to the right */
	@media (min-width: 1024px) {
		/* The sun, its birds and the boat make room for the words beside the scroll */
		.page {
			--sun-center: 85%;
			--birds-shift: 215;
		}

		.lower {
			--boat-top: calc(var(--sun-from-shore) - 14svh);
		}

		main {
			justify-content: start;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.tall-picture {
			transition: none;
		}
	}
</style>
