<!-- The question sits straight on the red sun, with no box behind it. The answers show below the
	sun one after the other. When: answerShow.svelte.ts -->
<script lang="ts">
	import Reading from '#lib/components/ui/Reading.svelte';
	import { AnswerShow } from './answerShow.svelte.ts';
	import ReviewAnswer from './ReviewAnswer.svelte';
	import sun from './artwork/sun.webp';

	const word = { written: '猫', kana: 'ねこ', meaning: 'cat' };
	const answer = new AnswerShow();
</script>

<section id="review" class="background-waves" aria-labelledby="review-title">
	<div class="page-width content">
		<div class="review">
			<div class="sun" {@attach answer.run}>
				<img src={sun} alt="" loading="lazy" />
				<div class="question">
					<p class="character" lang="ja">{word.written}</p>
					<!-- Without the English sound, because that is part of the answer -->
					<p class="reading"><Reading of={word.kana} kanaOnly /></p>
					<button type="button" onclick={answer.show}>What does this mean?</button>
				</div>
			</div>
			<ReviewAnswer {word} shown={answer.shown} />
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

	/* Above the patch behind the words, which would cover the answer on a phone */
	.review {
		position: relative;
		z-index: 1;
		display: grid;
		gap: var(--space-3);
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
		--color-kana: currentColor; /* Red on the red sun cannot be read */

		margin-top: var(--space-2);
		font-size: clamp(18px, 5.4vw, 24px);
		line-height: 1.3;
	}

	button {
		min-height: 48px;
		margin-top: var(--space-2);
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
				max-width: clamp(330px, 60svh, 560px);
			}

			.character {
				font-size: clamp(110px, 20svh, 192px);
			}
		}
	}
</style>
