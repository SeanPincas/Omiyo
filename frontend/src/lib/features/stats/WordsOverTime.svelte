<!-- The number of saved words at the end of each month. -->
<script lang="ts">
	import type { Progress } from '#lib/types/backend.ts';
	import { monthName } from './calendar.ts';
	import { chartLine } from './lineChart.ts';

	let { months }: { months: Progress['words_by_month'] } = $props();

	const MIN_HEIGHT = 200;

	let width = $state(480);
	let room = $state(330);
	const height = $derived(Math.max(room, MIN_HEIGHT));
	const box = $derived({ left: 44, right: width - 18, top: 28, bottom: height - 32 });
	const chart = $derived(
		chartLine(
			months.map(({ count }) => count),
			box
		)
	);
	const line = $derived(chart.points.map(({ x, y }) => `${x},${y}`).join(' '));
</script>

<!-- Drawn in real pixels, so the text keeps its size -->
<div bind:clientWidth={width} bind:clientHeight={room}>
	<svg {width} {height} role="img" aria-label="Words at the end of each month">
		{#each chart.steps as { value, y } (value)}
			<line class="step" x1={box.left} x2={box.right} y1={y} y2={y} />
			<text x={box.left - 10} y={y + 5} text-anchor="end">{value}</text>
		{/each}
		<polygon points="{box.left},{box.bottom} {line} {box.right},{box.bottom}" />
		<polyline points={line} />
		{#each chart.points as { x, y }, place (months[place].day)}
			<g class="point">
				<rect x={x - 24} y="0" width="48" {height} />
				<circle cx={x} cy={y} r="5" />
				<text class="value" {x} y={y - 12} text-anchor="middle">{months[place].count}</text>
				<text {x} y={height - 8} text-anchor="middle">{monthName(months[place].day)}</text>
			</g>
		{/each}
	</svg>
</div>

<style>
	div {
		position: relative;
		min-width: 0;
		min-height: 200px;
	}

	svg {
		position: absolute;
		overflow: visible;
	}

	.step {
		stroke: var(--color-line);
	}

	polygon {
		fill: rgb(36 35 33 / 8%);
	}

	polyline {
		fill: none;
		stroke: var(--color-ink);
		stroke-width: 2.5;
		stroke-linejoin: round;
	}

	circle {
		fill: var(--color-ink);
		stroke: var(--color-paper);
		stroke-width: 2;
	}

	text {
		fill: var(--color-faded-ink);
		font-size: 15px;
	}

	/* A wide strip around each point, so its number is easy to call up */
	rect {
		fill: transparent;
	}

	.value {
		fill: var(--color-ink);
		font-weight: 600;
		opacity: 0;
	}

	.point:last-child {
		circle {
			fill: var(--color-sun-red);
		}
	}

	.point:hover .value,
	.point:last-child .value {
		opacity: 1;
	}
</style>
