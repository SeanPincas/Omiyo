<!-- One square per day for the last three months. The darker, the more was added and practiced. -->
<script lang="ts">
	import type { Progress } from '#lib/types/backend.ts';
	import { calendarDays, describeDay, monthLabels } from './calendar.ts';

	let { activity, today }: { activity: Progress['activity']; today: string } = $props();

	const days = $derived(calendarDays(activity, today));
	const months = $derived(monthLabels(days));
	const activeDays = $derived(days.filter(({ count }) => count > 0).length);
</script>

<figure>
	<div
		class="days"
		role="img"
		aria-label="Active on {activeDays} {activeDays === 1 ? 'day' : 'days'} in the last three months"
	>
		{#each days as day (day.day)}
			<i
				class={['day', `level-${day.level}`, { today: day.isToday, later: day.isLater }]}
				title={day.isLater ? undefined : describeDay(day)}
			></i>
		{/each}
	</div>
	<figcaption aria-hidden="true">
		{#each months as { name, column } (column)}
			<span style:grid-column={column}>{name}</span>
		{/each}
	</figcaption>
</figure>

<style>
	figure {
		--columns: repeat(13, minmax(0, 1fr));

		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		gap: calc(6 * var(--u));
		margin: 0;
	}

	.days {
		display: grid;
		grid-template-columns: var(--columns);
		grid-template-rows: repeat(7, minmax(0, 1fr));
		grid-auto-flow: column;
		gap: 5px;
	}

	.day {
		border-radius: 3px;
		background-color: rgb(36 35 33 / 9%);

		&:hover {
			outline: 2px solid var(--color-ink);
			outline-offset: 1px;
		}
	}

	.level-1 {
		background-color: rgb(36 35 33 / 32%);
	}

	.level-2 {
		background-color: rgb(36 35 33 / 60%);
	}

	.level-3 {
		background-color: rgb(36 35 33 / 92%);
	}

	.today {
		box-shadow: inset 0 0 0 2px var(--color-sun-red);

		&:not(.level-0) {
			background-color: var(--color-sun-red);
		}
	}

	.later {
		visibility: hidden;
	}

	figcaption {
		display: grid;
		grid-template-columns: var(--columns);
		column-gap: 5px;
		color: var(--color-faded-ink);
		font-size: 15px;
		line-height: 1.2;
	}
</style>
