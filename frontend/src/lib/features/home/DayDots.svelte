<!--
	A dot for every part of the day, and when the next one comes. With `marks` the dots also say how
	each question went: a red dot with a check, or an empty red circle. The current one is the
	brushed circle with a red sun inside, as in the choices of the word box.
-->
<script lang="ts">
	import enso from '#lib/assets/buttons/enso.webp';
	import type { Mark } from './homePractice.svelte.ts';

	interface Props {
		perDay: number;
		place: number;
		nextAt: string;
		marks?: Record<number, Mark | undefined>;
	}

	let { perDay, place, nextAt, marks }: Props = $props();

	const lookOf = (dot: number) => {
		if (!marks) return dot === place ? 'red' : undefined;
		return marks[dot] ?? (dot === place ? 'current' : undefined);
	};
	const spoken = $derived(
		Array.from({ length: perDay }, (_, dot) => marks?.[dot])
			.map((mark, dot) => mark && `Question ${dot + 1} was ${mark}.`)
			.filter(Boolean)
			.join(' ')
	);
</script>

<div class={['next', { many: perDay > 5 }]}>
	<span class="dots" aria-hidden="true" style:--enso="url({enso})">
		{#each { length: perDay }, dot (dot)}
			<i class={lookOf(dot)}>
				{#if lookOf(dot) === 'right'}
					<svg viewBox="0 0 12 12"><path d="M3 6.3 5.2 8.4 9 4" /></svg>
				{/if}
			</i>
		{/each}
	</span>
	{#if spoken}<span class="spoken">{spoken}</span>{/if}
	<!-- Many dots leave less room for words -->
	<p>{perDay > 5 ? 'Next' : 'Next at'} {nextAt}</p>
</div>

<style>
	.next {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		color: var(--color-faded-ink);
		font-size: 15px;
		line-height: 1.2;
		letter-spacing: -0.01em;
		white-space: nowrap;
	}

	/* Beside each other on phones the cards are narrow */
	@container (max-width: 190px) {
		.next {
			flex-direction: column;
			gap: 4px;
		}
	}

	p {
		white-space: nowrap;
	}

	.dots {
		display: flex;
		align-items: center;
		gap: 5px;
	}

	.many {
		gap: 6px;

		.dots {
			gap: 2px;
		}

		.right,
		.wrong {
			--size: 11px;
		}

		.current {
			--size: 16px;
		}
	}

	i {
		--size: 8px;

		display: grid;
		width: var(--size);
		height: var(--size);
		border-radius: 50%;
		background-color: var(--color-tile-line);
	}

	.red {
		background-color: var(--color-sun-red);
	}

	.right,
	.wrong {
		--size: 13px;
	}

	.right {
		background-color: var(--color-sun-red);
	}

	.wrong {
		border: 2px solid var(--color-sun-red);
		background: none;
	}

	.current {
		--size: 18px;

		background:
			radial-gradient(circle, var(--color-sun-red) 3.5px, transparent 4px),
			var(--enso) 50% / 100% 100%;
	}

	path {
		fill: none;
		stroke: var(--color-on-sun-red);
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.spoken {
		position: absolute;
		clip-path: inset(50%);
	}
</style>
