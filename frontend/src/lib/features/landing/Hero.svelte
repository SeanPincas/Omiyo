<!--
	The valley. Its bottom edge is the shore, and Lake.svelte mirrors it from there, so both
	use the sizes set in the page.
-->
<script lang="ts">
	import { useClerkContext } from 'svelte-clerk/client';
	import { resolve } from '$app/paths';
	import Button from '#lib/components/ui/Button.svelte';
	import SunClouds from './clouds/SunClouds.svelte';
	import ValleyPicture from './ValleyPicture.svelte';

	const clerk = useClerkContext();
	const signedIn = $derived(!!clerk.auth.userId);
</script>

<section class="hero">
	<SunClouds />
	<ValleyPicture />

	<div class="page-width words on-painting">
		<h1>Remember the Japanese you learn.</h1>
		<p class="text-lead">
			A calm vocabulary journal for the words, readings and kanji you discover along the way.
		</p>
		<div class="actions">
			{#if signedIn}
				<Button large href={resolve('/(app)/home')}>Open your vocabulary journal</Button>
			{:else}
				<Button large href={resolve('/(public)/signin?register')}>
					Start your vocabulary journal
				</Button>
			{/if}
			<div class="on-paper">
				<Button large kind="secondary" href="#how-it-works">See how it works</Button>
			</div>
		</div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		isolation: isolate;
		overflow: clip;
		padding: 104px 0 calc(0.45 * var(--land));
	}

	/* Three lines, so it never reaches the sun */
	h1 {
		max-width: 8em;
	}

	.text-lead {
		max-width: min(228px, 62%);
		margin-top: var(--space-5);
		font-size: var(--text-body);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		margin-top: var(--space-6);
	}

	/* Keeps the outlined button readable where mountains pass behind it */
	.on-paper {
		display: grid;
		border-radius: 12px;
		background-color: rgb(243 240 232 / 82%);

		&:hover {
			background: none;
		}
	}

	@media (min-width: 768px) {
		.hero {
			min-height: var(--hero);
			padding: 120px 0 0;
		}

		h1 {
			max-width: 10.5em;
		}

		.text-lead {
			max-width: 460px;
			font-size: var(--text-lead);
		}
	}

	@media (min-width: 1024px) {
		.hero {
			padding-top: clamp(96px, 14svh, 150px);
		}

		.text-lead {
			margin-top: var(--space-4);
		}

		.actions {
			margin-top: clamp(20px, 3.5svh, 32px);
		}
	}
</style>
