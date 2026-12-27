<!-- Three steps, each with a paper lantern that shows examples: words, categories, meanings. -->
<script lang="ts">
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import { LanternShow } from './lanternShow.svelte.ts';
	import PaperLantern from './PaperLantern.svelte';

	const show = new LanternShow();
</script>

<section id="how-it-works" aria-labelledby="how-title">
	<div class="page-width">
		<h2 id="how-title" class="text-section">How Omiyo works</h2>

		<ol {@attach show.run}>
			<li>
				<div class="lantern">
					<PaperLantern lit={show.lit > 0} written={show.toAdd}>
						<p class="character" lang="ja">{show.toAdd.word}</p>
						<p class="reading"><Reading of={show.toAdd.reading} /></p>
					</PaperLantern>
				</div>
				<div>
					<h3>Add a word</h3>
					<p>Write it down with its reading and meaning while it is still fresh.</p>
				</div>
			</li>
			<li>
				<div class="lantern">
					<PaperLantern lit={show.lit > 1} written={show.category}>
						<span class="category"><Icon icon={categoryIcon(show.category.icon)} size={48} /></span>
						<p class="name">{show.category.name}</p>
					</PaperLantern>
				</div>
				<div>
					<h3>Organize it</h3>
					<p>Put it in a ready-made category, or make one that fits how you think.</p>
				</div>
			</li>
			<li>
				<div class="lantern">
					<PaperLantern lit={show.lit > 2} written={show.toReview}>
						<p class="meaning" style:--letters={show.toReview.meaning.length}>
							{show.toReview.meaning}
						</p>
						<p class="kanji" lang="ja">{show.toReview.word}</p>
						<p class="reading"><Reading of={show.toReview.reading} /></p>
					</PaperLantern>
				</div>
				<div>
					<h3>Review gently</h3>
					<p>Come back when you are ready. Nothing breaks if you skip a day.</p>
				</div>
			</li>
		</ol>
	</div>
</section>

<style>
	section {
		--section-height: auto;

		overflow: clip;
		padding: var(--space-8) 0;
	}

	ol {
		display: grid;
		gap: var(--space-7);
		margin: var(--space-6) 0 0;
		padding: 0;
		list-style: none;
	}

	/* Phones: each lantern beside its words */
	li {
		display: grid;
		grid-template-columns: clamp(118px, 38vw, 190px) minmax(0, 1fr);
		align-items: center;
		gap: var(--space-5);
	}

	li p {
		margin-top: var(--space-2);
		color: var(--color-soft-ink);
	}

	/* Written on the paper, so it grows with the lantern */
	.lantern {
		line-height: 1.1;

		p {
			margin: 0;
			color: var(--color-ink);
		}

		.character {
			font-size: 35cqi;
			font-weight: 300;
		}

		.reading {
			margin-top: 1cqi;
			font-size: 9.5cqi;
		}

		.meaning {
			/* A long word is written smaller, so it stays between the posts */
			font-size: min(19cqi, 92cqi / var(--letters));
			font-weight: 500;
			letter-spacing: -0.02em;
		}

		.kanji {
			margin-top: 2cqi;
			font-size: 15cqi;
			font-weight: 300;
		}

		.name {
			margin-top: 2cqi;
			font-size: 7.2cqi;
			font-weight: 500;
			line-height: 1.2;
			text-wrap: balance;
		}

		.category :global(svg) {
			width: 27cqi;
			height: 27cqi;
			stroke-width: 1.1;
		}
	}

	@media (min-width: 768px) {
		section {
			padding: clamp(28px, 5.4svh, 72px) 0;
		}

		h2 {
			text-align: center;
		}

		ol {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: clamp(32px, 4.4vw, 64px);
			margin-top: clamp(16px, 3svh, 36px);
		}

		li {
			grid-template-columns: minmax(0, 1fr);
			align-content: start;
			justify-items: center;
			gap: clamp(8px, 1.8svh, 20px);
			text-align: center;
		}

		/* Follows the height of the window too, so the words under it stay in view */
		.lantern {
			width: min(100%, clamp(190px, 38svh, 330px));
		}
	}
</style>
