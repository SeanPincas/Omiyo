<!--
	Three steps across a lake with a torii, each a black lily pad that shows examples: words, categories,
	meanings. The pads go up from left to right, away from the viewer.
-->
<script lang="ts">
	import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Reading from '#lib/components/ui/Reading.svelte';
	import padOne from './artwork/lily-pad-1.webp';
	import padTwo from './artwork/lily-pad-2.webp';
	import padThree from './artwork/lily-pad-3.webp';
	import LilyPad from './LilyPad.svelte';
	import ToriiScene from './ToriiScene.svelte';
	import { StepShow } from './stepShow.svelte.ts';

	const show = new StepShow();
</script>

<section id="how-it-works" aria-labelledby="how-title">
	<ToriiScene />
	<div class="page-width on-painting">
		<h2 id="how-title" class="text-section">How Omiyo works</h2>

		<ol {@attach show.run}>
			<li>
				<div class="pad">
					<LilyPad picture={padOne} shown={show.shown > 0} written={show.toAdd}>
						<p class="character" lang="ja">{show.toAdd.word}</p>
						<p class="reading"><Reading of={show.toAdd.reading} /></p>
					</LilyPad>
				</div>
				<h3>Add a word</h3>
				<p>Write it down with its reading and meaning while it is still fresh.</p>
			</li>
			<li>
				<div class="pad">
					<LilyPad picture={padTwo} shown={show.shown > 1} written={show.category}>
						<span class="category"><Icon icon={categoryIcon(show.category.icon)} size={48} /></span>
						<p class="name">{show.category.name}</p>
					</LilyPad>
				</div>
				<h3>Organize it</h3>
				<p>Put it in a ready-made category, or make one that fits how you think.</p>
			</li>
			<li>
				<div class="pad">
					<LilyPad picture={padThree} shown={show.shown > 2} written={show.toReview}>
						<p class="meaning">{show.toReview.meaning}</p>
						<p class="reading">
							<span class="kanji" lang="ja">{show.toReview.word}</span>
							<Reading of={show.toReview.reading} />
						</p>
					</LilyPad>
				</div>
				<h3>Review gently</h3>
				<p>Come back when you are ready. Nothing breaks if you skip a day.</p>
			</li>
		</ol>
	</div>
</section>

<style>
	section {
		--section-height: auto;
		--section-place: start;

		/* From the top of the section: the title under the pine branch, then the start of the lake */
		--title: 148px;
		--horizon: 318px;

		position: relative;
		isolation: isolate;
		overflow: clip;
		padding: var(--title) 0 250px;
	}

	h2 {
		height: calc(var(--horizon) - var(--title));
	}

	ol {
		display: grid;
		gap: var(--space-7);
		margin: 0;
		padding: var(--space-5) 0 0;
		list-style: none;
	}

	/* --near makes a pad larger the nearer it is to the viewer.
	   Phones: the pads cross the water from side to side, and the last one is the nearest. */
	li {
		--near: 0.84;

		width: min(100%, 300px);

		&:nth-child(2) {
			--near: 0.98;

			justify-self: end;
		}

		&:last-child {
			--near: 1.12;
		}

		> p {
			margin-top: var(--space-1);
			color: var(--color-soft-ink);
		}
	}

	.pad {
		/* A pad at normal distance. The writing follows this size and not --near, so it is equally
		   large on all three. */
		--normal: 262px;
		--part: calc(var(--normal) / 100);

		width: min(100%, calc(var(--near) * var(--normal)));
		margin-bottom: var(--space-5);
		line-height: 1.1;

		p {
			margin: 0;
		}

		.character {
			font-size: calc(18 * var(--part));
			font-weight: 300;
		}

		.reading {
			display: flex;
			align-items: baseline;
			gap: 0.45em;
			margin-top: calc(0.8 * var(--part));
			font-size: max(15px, calc(6.4 * var(--part)));
		}

		.meaning {
			font-size: calc(13 * var(--part));
			font-weight: 500;
			letter-spacing: -0.02em;
		}

		.name {
			margin-top: calc(0.8 * var(--part));
			font-size: max(15px, calc(6.4 * var(--part)));
			font-weight: 500;
		}

		.category :global(svg) {
			width: calc(17 * var(--part));
			height: calc(17 * var(--part));
			stroke-width: 1.2;
		}
	}

	li:nth-child(2) .pad {
		--float-delay: -2.6s;
	}

	li:nth-child(3) .pad {
		--float-delay: -4.4s;
	}

	@media (min-width: 768px) {
		section {
			--title: 122px;
			--horizon: 240px;

			padding-bottom: clamp(48px, 7.5svh, 92px);
		}

		ol {
			/* How much higher each pad is than the one before it */
			--rise: clamp(14px, 3.4svh, 34px);

			/* A larger pad has more room */
			grid-template-columns: minmax(0, 1.18fr) minmax(0, 1fr) minmax(0, 0.84fr);
			align-items: start;
			gap: clamp(24px, 4.4vw, 72px);
			padding-top: clamp(10px, 2.4svh, 26px);
		}

		li {
			width: auto;
			--near: 0.97;

			margin-top: var(--rise);

			&:first-child {
				--near: 1.18;

				margin-top: calc(2 * var(--rise));
			}

			&:last-child {
				--near: 0.77;

				margin-top: 0;
			}
		}

		/* Follows the height of the window too, so the words under it stay in view */
		.pad {
			--normal: min(clamp(210px, 42svh, 380px), 26vw);

			margin-bottom: clamp(12px, 3svh, 28px);

			.character {
				font-size: calc(21 * var(--part));
			}
		}
	}

	/* The branch is beside the title here, so everything moves up */
	@media (min-width: 1400px) {
		section {
			--title: clamp(48px, 8svh, 84px);
			--horizon: clamp(172px, 28svh, 290px);

			padding-bottom: clamp(36px, 7svh, 72px);
		}
	}
</style>
