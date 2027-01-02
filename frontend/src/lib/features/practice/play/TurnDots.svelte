<!-- One dot for each turn: a check for right, an empty ring for wrong, and an ink circle for now -->
<script lang="ts">
	import enso from '#lib/assets/buttons/enso.webp';

	interface Props {
		answers: boolean[];
		turns: number;
		/** No turn is waiting any more */
		over: boolean;
	}

	let { answers, turns, over }: Props = $props();
</script>

<span
	role="img"
	aria-label="Turn {Math.min(answers.length + 1, turns)} of {turns}"
	style:--enso="url({enso})"
>
	{#each { length: turns }, turn (turn)}
		<i
			class={{
				right: answers[turn],
				wrong: answers[turn] === false,
				now: !over && turn === answers.length
			}}
		>
			{#if answers[turn]}
				<svg viewBox="0 0 12 12"><path d="M3 6.3 5.2 8.4 9 4" pathLength="1" /></svg>
			{/if}
		</i>
	{/each}
</span>

<style>
	span {
		display: flex;
		align-items: center;
		gap: calc(7 * var(--u, 1px));
		height: calc(26 * var(--u, 1px));
	}

	i {
		display: grid;
		flex: none;
		place-items: center;
		width: calc(10 * var(--u, 1px));
		height: calc(10 * var(--u, 1px));
		border-radius: 50%;
		background-color: var(--color-tile-line);
	}

	.right,
	.wrong {
		width: calc(17 * var(--u, 1px));
		height: calc(17 * var(--u, 1px));
		background-color: var(--color-sun-red);
		animation: come 500ms ease-out;
	}

	.wrong {
		border: 2.5px solid var(--color-sun-red);
		background: none;
	}

	.now {
		width: calc(26 * var(--u, 1px));
		height: calc(26 * var(--u, 1px));
		border-radius: 0;
		background:
			radial-gradient(
				circle,
				var(--color-sun-red) calc(5 * var(--u, 1px)),
				transparent calc(5.5 * var(--u, 1px))
			),
			var(--enso) 50% / 100% 100%;
		animation: come 700ms ease-out;
	}

	svg {
		width: 100%;
	}

	path {
		fill: none;
		stroke: var(--color-on-sun-red);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	@keyframes come {
		from {
			opacity: 0;
			transform: scale(0.6);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		i {
			animation: none !important;
		}
	}
</style>
