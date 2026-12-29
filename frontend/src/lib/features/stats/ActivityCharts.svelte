<!-- Two charts that share one place: what was done each day, and how the number of words grew. -->
<script lang="ts">
	import { BackIcon, NextIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Progress } from '#lib/types/backend.ts';
	import ActivityCalendar from './ActivityCalendar.svelte';
	import WordsOverTime from './WordsOverTime.svelte';

	let { progress }: { progress: Progress } = $props();

	const pages = ['Activity', 'Words over time'];
	let shown = $state(0);
</script>

<section>
	<div class="top">
		<div class="names">
			{#each pages as name, place (name)}
				<button type="button" aria-pressed={place === shown} onclick={() => (shown = place)}>
					{name}
				</button>
			{/each}
		</div>
		<div class="turn">
			<button
				type="button"
				aria-label="Previous chart"
				disabled={shown === 0}
				onclick={() => (shown -= 1)}
			>
				<Icon icon={BackIcon} size={20} />
			</button>
			{#each pages as name, place (name)}<i class={{ now: place === shown }}></i>{/each}
			<button
				type="button"
				aria-label="Next chart"
				disabled={shown === pages.length - 1}
				onclick={() => (shown += 1)}
			>
				<Icon icon={NextIcon} size={20} />
			</button>
		</div>
	</div>

	<div class="chart">
		{#if shown === 0}
			<ActivityCalendar activity={progress.activity} today={progress.today} />
		{:else}
			<WordsOverTime months={progress.words_by_month} />
		{/if}
	</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	.top,
	.names,
	.turn {
		display: flex;
		align-items: center;
	}

	.top {
		justify-content: space-between;
	}

	.names {
		gap: calc(20 * var(--u));
	}

	.turn {
		gap: var(--space-2);
	}

	button {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 4px;
		}

		&:hover:enabled {
			color: var(--color-sun-red-dark);
		}
	}

	.names button {
		border-bottom: 3px solid transparent;
		color: var(--color-faded-ink);
		font-size: calc(18 * var(--u));

		&[aria-pressed='true'] {
			border-color: var(--color-sun-red);
			color: var(--color-ink);
			font-weight: 600;
		}
	}

	.turn button {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;

		&:disabled {
			opacity: 0.3;
			cursor: default;
		}
	}

	i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background-color: var(--color-tile-line);

		&.now {
			background-color: var(--color-sun-red);
		}
	}

	/* Both charts fill the same place, so turning the page moves nothing */
	.chart {
		flex: 1;
		display: grid;
		min-height: calc(330 * var(--u));
		margin-top: calc(14 * var(--u));
	}
</style>
