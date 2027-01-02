<!-- How a game went, as calm as still water: a drop falls, rings spread, and the sign comes up slowly.
	Nobody has to wait for it: a tap shows everything at once. The look: context/GAMES_DESIGN.md -->
<script lang="ts">
	import { fade } from 'svelte/transition';
	import { livesLeft, rankOf } from './rules.ts';

	interface Props {
		answers: boolean[];
		turns: number;
		/** Words that Omiyo added to this game */
		added: number;
		onnew: () => void;
		onagain: () => void;
	}

	let { answers, turns, added, onnew, onagain }: Props = $props();

	const won = $derived(livesLeft(answers) > 0);
	const right = $derived(answers.filter(Boolean).length);
	const text = $derived.by(() => {
		if (right === turns) return 'Every turn was right.';
		return right ? `${right} of ${turns} turns were right.` : 'No turn was right this time.';
	});

	/** Someone tapped, and does not want to wait */
	let settled = $state(false);
	const RINGS = 4;
	const PETALS = 16;
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class={['end', won ? 'won' : 'lost', { settled }]}
	in:fade={{ duration: 1800 }}
	out:fade={{ duration: 1000 }}
	onpointerdown={() => (settled = true)}
>
	{#if won}
		{#each { length: PETALS }, petal (petal)}
			<i
				class="petal"
				style:left="{((petal * 137) % 1400) / 13.25}%"
				style:--time="{13 + (petal % 5) * 2}s"
				style:--late="{2.6 + ((petal * 1.7) % 11)}s"
			></i>
		{/each}
	{/if}

	<div class="result">
		<div class="water">
			<svg viewBox="-50 -50 100 100" aria-hidden="true">
				{#each { length: RINGS }, ring (ring)}
					<circle r="49" style:--late="{1.1 + ring * 1.9}s" />
				{/each}
			</svg>
			<i class="drop"></i>
			<div class="sign">
				<span lang="ja">{won ? '勝' : '負'}</span>
				<small><span lang="ja">{won ? 'かち' : 'まけ'}</span> {won ? 'kachi' : 'make'}</small>
			</div>
		</div>
		<div role="status">
			<h3>{won ? 'You won' : 'You failed'}</h3>
			<p>{text}</p>
			<p class="rank">Rank <b>{rankOf(answers, turns)}</b></p>
		</div>
		<div class="buttons">
			{#if added}
				<button type="button" onclick={onnew}>
					{added} new {added === 1 ? 'word' : 'words'}
				</button>
			{/if}
			<button type="button" onclick={onagain}>Play again</button>
		</div>
	</div>
</div>

<style>
	.end {
		position: absolute;
		z-index: 30;
		inset: 0;
		display: grid;
		place-items: center;
		overflow: hidden;
		background-color: rgb(243 240 232 / 94%);
		text-align: center;
	}

	.lost {
		background-color: rgb(36 35 33 / 90%);
		color: var(--color-on-ink);
	}

	.result {
		position: relative;
		padding: 0 16px;
	}

	.water {
		--sign: calc(220 * var(--u));

		position: relative;
		width: var(--sign);
		height: var(--sign);
		margin: 0 auto calc(16 * var(--u));
	}

	/* Rings on the water. They spread from the sign over the whole window, and get weaker. */
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}

	circle {
		fill: none;
		stroke: var(--color-sun-red);
		stroke-width: 1.5;
		opacity: 0;
		vector-effect: non-scaling-stroke;
		animation: spread 7.6s var(--late) cubic-bezier(0.16, 0.6, 0.4, 1) infinite;
	}

	.lost circle {
		stroke: var(--color-on-ink-faded);
	}

	.drop {
		position: absolute;
		top: 50%;
		left: 50%;
		width: calc(13 * var(--u));
		height: calc(18 * var(--u));
		margin: calc(-9 * var(--u)) calc(-6.5 * var(--u));
		border-radius: 50% 50% 50% 50% / 64% 64% 36% 36%;
		background-color: var(--color-sun-red);
		opacity: 0;
		animation: fall-in 1100ms 100ms cubic-bezier(0.5, 0, 0.9, 0.6);
	}

	.lost .drop {
		background-color: var(--color-on-ink-faded);
	}

	.sign {
		position: absolute;
		inset: 0;
		display: grid;
		align-content: center;
		justify-items: center;
		border-radius: 50%;
		background-color: var(--color-sun-red);
		color: var(--color-on-sun-red);
		animation: come-up 2200ms 1100ms cubic-bezier(0.22, 0.8, 0.36, 1) backwards;

		> span {
			font-size: calc(106 * var(--u));
			font-weight: 300;
			line-height: 1.1;
		}
	}

	.lost .sign {
		border: 3px solid var(--color-field-line);
		background: none;
		color: var(--color-on-ink-faded);
	}

	small {
		font-size: max(15px, calc(19 * var(--u)));

		span {
			font-size: 1.1em;
			font-weight: 300;
		}
	}

	/* One after the other, each like something that comes up to the surface */
	h3,
	p,
	.buttons {
		animation: surface 1500ms var(--late) ease-out backwards;
	}

	h3 {
		--late: 2000ms;

		font-size: calc(38 * var(--u));
		font-weight: 500;
		line-height: 1.15;
	}

	p {
		--late: 2500ms;

		margin-top: calc(4 * var(--u));
		font-size: max(16px, calc(21 * var(--u)));
	}

	.rank {
		--late: 3000ms;

		display: flex;
		align-items: center;
		justify-content: center;
		gap: calc(14 * var(--u));
		margin: calc(16 * var(--u)) 0;
		font-size: max(17px, calc(22 * var(--u)));
		font-weight: 500;
	}

	b {
		display: grid;
		place-items: center;
		width: calc(52 * var(--u));
		height: calc(52 * var(--u));
		border-radius: calc(12 * var(--u));
		background-color: var(--color-sun-red);
		box-shadow:
			inset 0 0 0 2px var(--color-sun-red),
			inset 0 0 0 3.5px rgb(255 255 255 / 85%);
		color: var(--color-on-sun-red);
		font-size: calc(28 * var(--u));
		font-weight: 600;
	}

	.buttons {
		--late: 3500ms;

		display: flex;
		justify-content: center;
		gap: calc(14 * var(--u));
	}

	button {
		min-height: max(44px, calc(46 * var(--u)));
		padding: 0 calc(26 * var(--u));
		border: 1.5px solid currentColor;
		border-radius: calc(12 * var(--u));
		background: none;
		color: inherit;
		font: inherit;
		font-size: max(15px, calc(18 * var(--u)));
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color 250ms ease,
			border-color 250ms ease,
			color 250ms ease;

		&:hover {
			border-color: var(--color-sun-red);
			background-color: var(--color-sun-red);
			color: var(--color-on-sun-red);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 3px;
		}
	}

	/* They sway down slowly, and only when the sign is there */
	.petal {
		position: absolute;
		top: -30px;
		width: calc(17 * var(--u));
		height: calc(14 * var(--u));
		border-radius: 80% 10%;
		background-color: #dc8f8a;
		opacity: 0;
		animation: float-down var(--time) var(--late) linear infinite;
	}

	@keyframes spread {
		0% {
			opacity: 0;
			transform: scale(0.35);
		}

		18% {
			opacity: 0.5;
		}

		100% {
			opacity: 0;
			transform: scale(4.6);
		}
	}

	@keyframes fall-in {
		0% {
			opacity: 0;
			transform: translateY(calc(-230 * var(--u)));
		}

		25% {
			opacity: 1;
		}

		94% {
			opacity: 1;
			transform: none;
		}

		100% {
			opacity: 0;
			transform: scale(1.8, 0.3);
		}
	}

	@keyframes come-up {
		from {
			opacity: 0;
			filter: blur(12px);
			transform: scale(0.8);
		}
	}

	@keyframes surface {
		from {
			opacity: 0;
			filter: blur(5px);
			transform: translateY(calc(12 * var(--u)));
		}
	}

	@keyframes float-down {
		0% {
			opacity: 0;
			transform: translate(0, 0) rotate(0);
		}

		10% {
			opacity: 0.9;
		}

		35% {
			transform: translate(-60px, 35cqh) rotate(150deg);
		}

		65% {
			transform: translate(-30px, 68cqh) rotate(290deg);
		}

		90% {
			opacity: 0.9;
		}

		100% {
			opacity: 0;
			transform: translate(-110px, 106cqh) rotate(460deg);
		}
	}

	.settled {
		.sign,
		h3,
		p,
		.buttons {
			animation-delay: 0ms;
			animation-duration: 400ms;
		}

		.drop {
			animation: none;
		}
	}

	@media (max-width: 1023px) {
		.water {
			--sign: clamp(130px, 28svh, 210px);
		}

		.sign > span {
			font-size: calc(var(--sign) * 0.47);
		}

		h3 {
			font-size: 34px;
		}

		p {
			font-size: 19px;
		}

		.rank {
			font-size: 20px;
		}
	}

	/* Without movement it only fades in */
	@media (prefers-reduced-motion: reduce) {
		.sign,
		h3,
		p,
		.buttons,
		.drop,
		circle {
			animation: none;
		}

		.petal {
			display: none;
		}
	}
</style>
