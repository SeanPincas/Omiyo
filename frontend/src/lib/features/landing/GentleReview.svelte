<!-- The question sits straight on the red sun, with no box behind it. -->
<script lang="ts">
	import Reading from '#lib/components/ui/Reading.svelte';
	import sun from './artwork/sun.webp';

	let shown = $state(false);
</script>

<section id="review" class="background-waves" aria-labelledby="review-title">
	<div class="page-width content">
		<div class="sun">
			<img src={sun} alt="" loading="lazy" />
			<div class="question">
				<p class="character" lang="ja">猫</p>
				<p class="reading"><Reading of="ねこ" /></p>
				<div class="answer" aria-live="polite">
					{#if shown}
						<p class="meaning">cat</p>
					{:else}
						<button type="button" onclick={() => (shown = true)}>What does this mean?</button>
					{/if}
				</div>
			</div>
		</div>

		<div class="words">
			<h2 id="review-title" class="text-section">Review without the pressure.</h2>
			<p class="text-lead">
				The memory game uses your own words, from one category or all of them. There is no timer and
				no leaderboard.
			</p>
			<p class="text-lead">
				Finish with a simple E–S reflection, then see which words deserve another look. The letter
				is not saved.
			</p>
		</div>
	</div>
</section>

<style>
	section {
		overflow: clip;
		padding: var(--space-8) 0;
	}

	.content {
		display: grid;
		gap: var(--space-6);
		align-items: center;
	}

	.sun {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		max-width: 520px;
		aspect-ratio: 1;
		margin: 0 auto;

		/* Keeps the waves from showing through */
		&::before {
			content: '';
			position: absolute;
			inset: 7%;
			border-radius: 50%;
			background-color: var(--color-old-white);
		}
	}

	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.question {
		position: relative;
		color: var(--color-on-sun-red);
		text-align: center;
	}

	.character {
		font-size: clamp(min(120px, 32vw), 13vw, 184px);
		font-weight: 300;
		line-height: 1;
	}

	.reading {
		--sound-color: currentColor;

		margin-top: var(--space-2);
		font-size: clamp(18px, 5.4vw, 24px);
		line-height: 1.3;
	}

	.answer {
		min-height: 48px;
		margin-top: var(--space-2);

		p {
			animation: appear 220ms ease-out;
		}
	}

	button {
		min-height: 48px;
		padding: var(--space-2) var(--space-4);
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: inherit;
		font: inherit;
		font-size: clamp(16px, 5vw, 20px);
		font-weight: 600;
		cursor: pointer;

		&:hover {
			text-decoration: underline;
			text-underline-offset: 5px;
		}

		&:focus-visible {
			outline: 2px solid currentColor;
			outline-offset: 3px;
		}
	}

	.meaning {
		font-size: 30px;
		font-weight: 600;
		line-height: 1.2;
	}

	@keyframes appear {
		from {
			opacity: 0;
			transform: translateY(6px);
		}
	}

	/* A plain patch with soft edges behind the words */
	.words {
		border-radius: 40px;
		background-color: var(--color-old-white);
		box-shadow: 0 0 36px 32px var(--color-old-white);
	}

	.words p {
		margin-top: var(--space-4);
	}

	@media (min-width: 768px) {
		section {
			padding: var(--space-9) 0;
		}

		.content {
			grid-template-columns: 7fr 5fr;
			gap: clamp(48px, 5.6vw, 80px);
		}

		@media (min-width: 1024px) {
			section {
				padding: var(--section-space) 0;
			}

			.content {
				grid-template-columns: 1fr 1fr;
			}

			.sun {
				max-width: clamp(330px, 64svh, 580px);
			}

			.character {
				font-size: clamp(110px, 22svh, 200px);
			}
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.answer p {
			animation: none;
		}
	}
</style>
