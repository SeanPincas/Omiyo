<!-- The keyboard itself. The long line in its head moves it. -->
<script lang="ts">
	import { CloseIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import KanaKeys from './KanaKeys.svelte';
	import KanaRows from './KanaRows.svelte';
	import { layouts } from './keys.ts';
	import LetterKeys from './LetterKeys.svelte';
	import LightSwitch from './LightSwitch.svelte';
	import type { ScreenKeyboard } from './screenKeyboard.svelte.ts';

	interface Props {
		keyboard: ScreenKeyboard;
		/** How far to move, in pixels */
		onmove: (right: number, down: number) => void;
		onclose: () => void;
	}

	let { keyboard, onmove, onclose }: Props = $props();

	const wide = new MediaQuery('(min-width: 768px)', true);
	const STEP = 24;

	let last = { x: 0, y: 0 };

	function drag(event: PointerEvent & { currentTarget: HTMLElement }) {
		event.preventDefault();
		event.currentTarget.setPointerCapture(event.pointerId);
		last = { x: event.clientX, y: event.clientY };
	}

	function move(event: PointerEvent & { currentTarget: HTMLElement }) {
		if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
		onmove(event.clientX - last.x, event.clientY - last.y);
		last = { x: event.clientX, y: event.clientY };
	}

	function press(event: KeyboardEvent) {
		const way = {
			ArrowLeft: [-STEP, 0],
			ArrowRight: [STEP, 0],
			ArrowUp: [0, -STEP],
			ArrowDown: [0, STEP]
		}[event.key];
		if (!way) return;
		event.preventDefault();
		event.stopPropagation();
		onmove(way[0], way[1]);
	}
</script>

<section aria-label="Keyboard" class={{ light: keyboard.light }}>
	<header>
		<div class="layouts" role="group" aria-label="Keys">
			{#each layouts as { layout, name } (layout)}
				<button
					type="button"
					aria-pressed={layout === keyboard.layout}
					onpointerdown={(event) => event.preventDefault()}
					onclick={() => (keyboard.layout = layout)}
				>
					{name}
				</button>
			{/each}
		</div>
		<button
			type="button"
			class="grip"
			aria-label="Move the keyboard"
			onpointerdown={drag}
			onpointermove={move}
			onkeydown={press}
		></button>
		<div class="end">
			<LightSwitch bind:light={keyboard.light} />
			<button
				type="button"
				class="close"
				aria-label="Close the keyboard"
				onpointerdown={(event) => event.preventDefault()}
				onclick={onclose}
			>
				<Icon icon={CloseIcon} size={22} />
			</button>
		</div>
	</header>
	<div class="keys">
		{#if keyboard.layout === 'qwerty'}<LetterKeys {keyboard} />
		{:else if wide.current}<KanaKeys {keyboard} />
		{:else}<KanaRows {keyboard} />{/if}
	</div>
</section>

<style>
	section {
		--panel: var(--color-ink);
		--key: rgb(255 255 255 / 7%);
		--key-side: rgb(255 255 255 / 14%);
		--chosen: var(--color-sun-red-pale);

		border-radius: 16px;
		background-color: var(--panel);
		box-shadow: 0 18px 50px rgb(20 18 14 / 42%);
		color: var(--color-on-ink);
		font-family: var(--font-english), var(--font-japanese);
		font-size: 16px;
		user-select: none;
		transition:
			background-color 260ms ease,
			color 260ms ease;

		&.light {
			--panel: var(--color-paper);
			--key: #efebe0;
			--key-side: #e0dacb;
			--chosen: var(--color-sun-red-dark);

			box-shadow:
				0 0 0 1px var(--color-line),
				0 18px 50px rgb(36 35 33 / 26%);
			color: var(--color-ink);
		}
	}

	header {
		display: grid;
		grid-template-columns: 1fr 130px 1fr;
		align-items: center;
		min-height: 48px;
		padding: 0 8px 0 18px;
	}

	button {
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 1px;
			border-radius: 6px;
		}
	}

	.layouts {
		display: flex;
		gap: 16px;

		button {
			min-height: 44px;
			padding: 4px 0 0;
			font-weight: 500;

			&::after {
				content: '';
				display: block;
				height: 3px;
				margin-top: 2px;
				border-radius: 3px;
				background-color: transparent;
			}

			&:hover {
				color: var(--chosen);
			}

			&[aria-pressed='true'] {
				color: var(--chosen);
				font-weight: 600;

				&::after {
					background-color: var(--color-sun-red);
				}
			}
		}
	}

	.grip {
		display: grid;
		align-items: center;
		height: 44px;
		padding: 0;
		cursor: grab;
		touch-action: none;

		&::before {
			content: '';
			height: 6px;
			border-radius: 6px;
			background-color: currentColor;
			opacity: 0.72;
			transition: opacity 150ms ease;
		}

		&:hover::before {
			opacity: 1;
		}

		&:active {
			cursor: grabbing;

			&::before {
				background-color: var(--color-sun-red);
				opacity: 1;
			}
		}
	}

	.end {
		justify-self: end;
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.close {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;

		&:hover {
			color: var(--color-sun-red);
		}
	}

	.keys {
		padding: 2px 14px 14px;
	}

	/* Phones: the line for moving it stands above the rest */
	@media (max-width: 767px) {
		header {
			grid-template-columns: 1fr auto;
			padding: 0 2px 0 12px;
		}

		.grip {
			grid-row: 1;
			grid-column: 1 / -1;
			justify-self: center;
			width: 130px;
			height: 24px;
		}

		.layouts {
			gap: 10px;
			font-size: 15px;
		}

		.end {
			gap: 2px;
		}

		.keys {
			padding: 2px 8px 10px;
		}
	}

	@media (max-width: 359px) {
		.layouts {
			gap: 9px;

			button {
				font-size: 15px;
				letter-spacing: -0.02em;
			}
		}
	}

	@media (prefers-reduced-motion: reduce) {
		section {
			transition: none;
		}
	}
</style>
