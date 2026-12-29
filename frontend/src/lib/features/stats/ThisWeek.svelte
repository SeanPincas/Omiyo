<!-- The weekly goal as a brush circle that fills up, the streak, and the practiced words. -->
<script lang="ts">
	import type { Progress } from '#lib/types/backend.ts';
	import enso from './artwork/enso.webp';
	import { calendarDays } from './calendar.ts';

	let { progress }: { progress: Progress } = $props();

	const LETTERS = 'MTWTFSS';

	const goalPart = $derived(Math.min(progress.words_this_week / progress.weekly_goal, 1));
	const practicedPart = $derived(progress.practiced_words / Math.max(progress.total_words, 1));
	const week = $derived(calendarDays(progress.activity, progress.today, 1));
</script>

<section>
	<div class="goal">
		<img class="pale" src={enso} alt="" />
		<img class="full" src={enso} alt="" style:--part="{goalPart * 100}%" />
		<p>
			Weekly goal
			<strong>{progress.words_this_week}</strong>
			of {progress.weekly_goal} words
		</p>
	</div>

	<div>
		<div class="line">
			<h3>{progress.current_streak}-day streak</h3>
			<p>Longest <strong>{progress.longest_streak}</strong></p>
		</div>
		<ol>
			{#each week as { day, count, isToday }, place (day)}
				<li>
					<i class={{ done: count > 0, today: isToday }} style:rotate="{place * 53}deg"></i>
					<span aria-hidden="true">{LETTERS[place]}</span>
					<span class="hidden">
						{new Date(day).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })}:
						{count > 0 ? 'active' : 'nothing yet'}
					</span>
				</li>
			{/each}
		</ol>

		<div class="line">
			<h3>Practiced words</h3>
			<p><strong>{progress.practiced_words}</strong> of {progress.total_words}</p>
		</div>
		<div class="track"><i style:width="{practicedPart * 100}%"></i></div>
	</div>
</section>

<style>
	section {
		display: grid;
		grid-template-columns: min(calc(166 * var(--u)), 34vw) minmax(0, 1fr);
		gap: clamp(18px, calc(30 * var(--u)), 42px);
		align-items: center;
		min-height: calc(168 * var(--u));
	}

	.goal {
		position: relative;
		aspect-ratio: 1;

		p {
			position: absolute;
			inset: 0;
			display: grid;
			place-content: center;
			justify-items: center;
			font-size: max(14px, calc(15 * var(--u)));
			line-height: 1.15;
		}

		strong {
			font-size: calc(46 * var(--u));
			line-height: 1;
		}
	}

	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	.pale {
		filter: grayscale(1);
		opacity: 0.32;
	}

	/* Starts where the brush touched the paper */
	.full {
		mask: conic-gradient(from -36deg, #000 var(--part), transparent calc(var(--part) + 0.5%));
	}

	.line {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		flex-wrap: wrap;
		column-gap: var(--space-2);
		white-space: nowrap;
	}

	p {
		color: var(--color-faded-ink);
	}

	strong {
		color: var(--color-ink);
		font-size: calc(26 * var(--u));
		font-weight: 500;
		line-height: 1.2;
	}

	ol {
		display: flex;
		justify-content: space-between;
		margin: calc(4 * var(--u)) 0 calc(14 * var(--u));
		padding: 0;
		list-style: none;
		color: var(--color-faded-ink);
	}

	li {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 3px;
		font-size: 15px;
		line-height: 1.3;

		/* A drop of ink. Each is turned a little, so no two look the same. */
		i {
			width: calc(18 * var(--u));
			height: calc(18 * var(--u));
			border: 1.5px solid var(--color-tile-line);
			border-radius: 52% 48% 45% 55% / 50% 56% 44% 50%;

			&.today {
				border-color: var(--color-sun-red);
			}

			&.done {
				border-color: transparent;
				background-color: var(--color-ink);
				background-clip: border-box;

				&.today {
					background-color: var(--color-sun-red);
				}
			}
		}
	}

	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	.track {
		height: calc(10 * var(--u));
		margin-top: calc(6 * var(--u));
		overflow: hidden;
		border-radius: 10px;
		background-color: rgb(36 35 33 / 11%);

		i {
			display: block;
			height: 100%;
			border-radius: inherit;
			background-color: var(--color-ink);
		}
	}
</style>
