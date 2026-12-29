<!-- The lake mirrors the valley in Hero.svelte. The visitor's first word starts here. -->
<script lang="ts">
	import LakePicture from './LakePicture.svelte';
	import WordBox from './WordBox.svelte';
</script>

<section class="lake" aria-labelledby="first-word">
	<LakePicture />

	<div class="page-width on-painting">
		<div class="ask"><WordBox /></div>
		<div class="about">
			<h2>Your Japanese learning, organized your way.</h2>
			<p class="text-lead">
				You already study somewhere: a class, an app, a show with subtitles. Omiyo is where the
				words go afterwards, so you can find them again.
			</p>
		</div>
	</div>
</section>

<style>
	.lake {
		--boat-top: calc(var(--sun-from-shore) + 26px);

		position: relative;
		isolation: isolate;
		overflow: clip;
		padding: 28px 0 var(--space-6);

		/* The sample words take two rows here. */
		@media (max-width: 374px) {
			--boat-top: calc(var(--sun-from-shore) + 56px);
		}
	}

	.ask {
		min-height: calc(var(--sun-from-shore) - 20px);
	}

	.about {
		margin-top: 132px;
	}

	.about h2 {
		font-size: clamp(28px, 3.2vw, 44px);
		line-height: 1.14;
	}

	.about p {
		margin-top: var(--space-4);

		@media (min-width: 768px) and (max-width: 1180px) {
			max-width: 420px;
		}
	}

	@media (min-width: 768px) {
		.lake {
			--boat-top: calc(var(--sun-from-shore) - 90px);

			min-height: calc(var(--sun-from-shore) + var(--sun) + var(--space-7));
			padding-top: var(--space-8);
		}

		.ask {
			max-width: 700px;
			min-height: 0;
			margin: 0 auto;
		}

		.about {
			max-width: 480px;
			margin-top: var(--space-8);
		}

		.about p {
			max-width: 420px;
		}
	}

	@media (min-width: 1024px) {
		.lake {
			--boat-top: calc(var(--sun-from-shore) - 24px);

			padding-top: clamp(56px, 0.1 * var(--hero), 120px);
		}

		.about {
			max-width: 560px;
			margin-top: clamp(40px, 0.07 * var(--hero), 88px);
		}

		.about p {
			max-width: 520px;
		}
	}
</style>
