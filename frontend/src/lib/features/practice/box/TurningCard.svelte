<!-- A few faces in one place. The next one comes by itself: the line under its title shows when. It waits
	while the mouse or the keyboard is on it, and it can be paused. All faces are as large as the largest. -->
<script lang="ts" generics="Face extends { name: string }">
	import type { Snippet } from 'svelte';
	import { PauseIcon, PlayIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		label: string;
		faces: Face[];
		face: Snippet<[Face]>;
	}

	let { label, faces, face }: Props = $props();

	let turned = $state(0);
	let paused = $state(false);
	const now = $derived(turned % faces.length);
</script>

<div class={['card', { paused }]}>
	<div class="top">
		<div class="titles" role="group" aria-label={label}>
			{#each faces as { name }, place (place)}
				<button
					type="button"
					aria-current={place === now || undefined}
					onclick={() => (turned = place)}
				>
					{name}
					{#if place === now}<span class="line" onanimationend={() => (turned = now + 1)}
						></span>{/if}
				</button>
			{/each}
		</div>
		<button
			type="button"
			class="pause"
			aria-label={paused ? 'Continue' : 'Pause'}
			onclick={() => (paused = !paused)}
		>
			<Icon icon={paused ? PlayIcon : PauseIcon} size={20} />
		</button>
	</div>
	<div class="faces">
		{#each faces as one, place (place)}
			<div class={['face', { shown: place === now }]}>{@render face(one)}</div>
		{/each}
	</div>
</div>

<style>
	.card {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: calc(7 * var(--u));
		min-width: 0;
	}

	.top,
	.titles {
		display: flex;
		align-items: center;
	}

	.top {
		justify-content: space-between;
	}

	.titles {
		gap: calc(26 * var(--u));
	}

	button {
		position: relative;
		padding: 0;
		border: 0;
		background: none;
		color: rgb(from var(--color-on-lacquer) r g b / 66%);
		font: inherit;
		cursor: pointer;

		&:hover {
			color: var(--color-on-lacquer);
		}

		&:focus-visible {
			outline: 2px solid var(--color-gold);
			outline-offset: 3px;
		}
	}

	.titles button {
		min-height: calc(40 * var(--u));
		font-size: max(18px, calc(22 * var(--u)));
		font-weight: 500;
		transition: color 300ms ease;

		&[aria-current] {
			color: var(--color-gold);
		}
	}

	.line,
	.line::before {
		position: absolute;
		inset: auto 0 0;
		height: 3px;
		border-radius: 2px;
		background-color: rgb(from var(--color-gold) r g b / 28%);
	}

	/* When it is full, the next face comes */
	.line::before {
		content: '';
		background-color: var(--color-gold);
		transform-origin: left;
		animation: fill 8s linear both;
	}

	.paused .line::before,
	.card:has(:focus-visible) .line::before {
		animation-play-state: paused;
	}

	@media (hover: hover) {
		.card:hover .line::before {
			animation-play-state: paused;
		}
	}

	@keyframes fill {
		from {
			scale: 0 1;
		}
	}

	.pause {
		display: grid;
		place-items: center;
		width: 40px;
		height: 40px;
		margin-right: -10px;
		border-radius: 50%;
		color: var(--color-gold);
	}

	.faces {
		display: grid;
		flex: 1;
		grid-template-columns: minmax(0, 1fr);
		overflow: clip;
		overflow-clip-margin: 14px;
	}

	.face {
		grid-area: 1 / 1;
		min-width: 0;
		opacity: 0;
		visibility: hidden;
		translate: 36px 0;
		transition:
			opacity 450ms ease,
			translate 550ms cubic-bezier(0.22, 1, 0.36, 1),
			visibility 0s 450ms;
	}

	.shown {
		opacity: 1;
		visibility: visible;
		translate: 0;
		transition-delay: 0s;
	}

	@media (max-width: 767px) {
		.titles {
			gap: clamp(9px, 4vw, 18px);
		}

		.titles button {
			min-height: 44px;
			font-size: clamp(15px, 4.5vw, 18px);
		}
	}

	@media (min-width: 1200px) and (max-height: 730px) {
		.pause {
			height: 30px;
		}
	}

	/* No movement: it only turns when a title is pressed */
	@media (prefers-reduced-motion: reduce) {
		.line::before,
		.face {
			animation: none;
			transition: none;
		}

		.pause {
			display: none;
		}
	}
</style>
