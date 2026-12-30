<!--
	Shows what toast says, on one wide brush stroke: long and low, so nobody takes it for a dialog.
	Green: something new is kept. Red: it failed. Black: everything else.
	Put it once in a layout. It floats above dialogs too. The page behind it can still be used: a click or
	a key closes it early, and does what it always does.
-->
<script lang="ts">
	import { SaveIcon, WarningIcon } from './appIcons.ts';
	import Icon from './Icon.svelte';
	import Reading from './Reading.svelte';
	import { toast } from './toast.svelte.ts';

	let box: HTMLDivElement;

	const message = $derived(toast.current);
	const word = $derived(message?.word);

	$effect(() => {
		// Opened again for every message, so it is always on top
		box.hidePopover();
		if (message && toast.open) box.showPopover();
	});
</script>

<svelte:window onpointerdown={() => toast.close()} onkeydown={() => toast.close()} />

<div
	bind:this={box}
	class={['toast', message?.kind, word && 'with-word']}
	popover="manual"
	role="status"
>
	{#key message}
		{#if message}
			<div class="stroke">
				{#if word}
					<span class="written" lang="ja" style:--letters={word.written.length}>
						{word.written}
					</span>
					<span class="about">
						<span class="sound">
							<Reading of={word.kana} soundOnly={word.written === word.kana} />
						</span>
						<span class="meaning">{word.meaning}</span>
					</span>
				{/if}
				<span class="text">{message.text}</span>
				<span class="mark">
					<Icon icon={message.kind === 'problem' ? WarningIcon : SaveIcon} size={24} />
				</span>
			</div>
		{/if}
	{/key}
</div>

<style>
	.toast {
		--stroke: var(--color-ink);
		--color-kana: currentColor; /* On the stroke everything is white */
		--paint-time: 900ms;
		--dry-time: 750ms;
		--paint: cubic-bezier(0.45, 0.05, 0.3, 1);

		position: fixed;
		inset: 0;
		width: min(560px, 100vw - 12px);
		height: fit-content;
		margin: auto;
		padding: 0;
		overflow: visible;
		border: 0;
		background: none;
		color: var(--color-on-sun-red);
		font-size: 22px;
		line-height: 1.3;
		/* Stays until the ink is gone */
		transition:
			display var(--dry-time) allow-discrete,
			overlay var(--dry-time) allow-discrete;
	}

	/* The wipe is a sheet with bristle marks at both ends, and only what is under it can be seen. It comes
	   from the left, so the ink seems to be painted, and leaves to the right, so the ink goes from the left. */
	.stroke {
		position: relative;
		z-index: 0;
		display: flex;
		align-items: center;
		gap: clamp(12px, 2vw, 26px);
		min-height: 104px;
		padding: 18px clamp(34px, 6vw, 64px);
		mask: url('./artwork/brush-wipe.webp') -200% 0 / 150% 100% no-repeat;
		transition: mask-position var(--dry-time) cubic-bezier(0.5, 0, 0.6, 1);

		/* A mask too, so it takes the color of the message */
		&::before {
			content: '';
			position: absolute;
			z-index: -1;
			inset: 0;
			background-color: var(--stroke);
			mask: url('./artwork/brush-stroke.webp') 0 0 / 100% 100%;
		}
	}

	.toast:popover-open .stroke {
		mask-position: 50% 0;
		transition: mask-position var(--paint-time) var(--paint);

		@starting-style {
			mask-position: 300% 0;
		}
	}

	.success {
		--stroke: var(--color-ink-green);
	}

	.problem {
		--stroke: var(--color-sun-red);
	}

	.text {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.mark {
		flex: none;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background-color: var(--color-on-sun-red);
		color: var(--stroke);
		animation: press 340ms 700ms cubic-bezier(0.3, 1.4, 0.5, 1) backwards;
	}

	.with-word {
		width: min(860px, 100vw - 12px);

		.stroke {
			min-height: 128px;
		}

		.text {
			flex: none;
			font-size: 18px;
		}

		/* Frosted glass: the page stays in sight, only a little soft */
		&::backdrop {
			background-color: rgb(251 250 246 / 34%);
			backdrop-filter: blur(2.5px);
			opacity: 0;
			transition:
				opacity var(--dry-time) ease,
				display var(--dry-time) allow-discrete,
				overlay var(--dry-time) allow-discrete;
		}

		&:popover-open::backdrop {
			opacity: 1;

			@starting-style {
				opacity: 0;
			}
		}
	}

	/* A long word gets smaller, so it stays in one row */
	.written {
		flex: none;
		font-size: min(68px, 270px / var(--letters));
		line-height: 1.1;
		white-space: nowrap;
	}

	.about {
		flex: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 18px;
		min-width: 0;
	}

	.meaning {
		display: -webkit-box;
		overflow: hidden;
		padding-bottom: 0.15em; /* Room for the lower part of a g */
		font-size: 30px;
		line-height: 1.2;
		overflow-wrap: anywhere;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}

	@media (max-width: 767px) {
		.toast {
			font-size: 18px;
		}

		.with-word .text {
			position: absolute;
			clip-path: inset(50%);
		}

		.written {
			font-size: min(52px, 112px / var(--letters));
		}

		.about {
			display: grid;
			justify-items: start;
		}

		.sound {
			font-size: 16px;
		}

		.meaning {
			font-size: 21px;
		}

		.mark {
			width: 38px;
			height: 38px;
		}
	}

	@keyframes press {
		from {
			opacity: 0;
			transform: scale(1.7);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.mark {
			animation: none;
		}

		/* Only a fade */
		.stroke,
		.toast:popover-open .stroke {
			mask: none;
			transition: opacity 200ms;
		}

		.toast:not(:popover-open) .stroke {
			opacity: 0;
		}
	}
</style>
