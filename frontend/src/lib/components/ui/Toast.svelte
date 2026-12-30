<!-- Shows what toast says, on a card. Put it once in a layout. It floats above dialogs too. The page behind
	it can still be used: a click or a key closes the card early, and does what it always does. -->
<script lang="ts">
	import { SaveIcon, WarningIcon } from './appIcons.ts';
	import Icon from './Icon.svelte';
	import Japanese from './Japanese.svelte';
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
	class={['toast red-lines', word && 'with-word']}
	popover="manual"
	role="status"
>
	{#if message}
		<span class="mark">
			<Icon icon={message.kind === 'success' ? SaveIcon : WarningIcon} size={24} />
		</span>
		<span class="text">{message.text}</span>
		{#if word}
			<span class="written" style:--letters={word.written.length}>
				<Japanese text={word.written} />
			</span>
			<span class="sound"><Reading of={word.kana} soundOnly={word.written === word.kana} /></span>
			<span class="meaning">{word.meaning}</span>
		{/if}
	{/if}
</div>

<style>
	.toast {
		position: fixed;
		inset: 0;
		width: min(340px, 100vw - 2 * var(--page-edge));
		height: fit-content;
		margin: auto;
		padding: var(--space-5);
		border-radius: var(--radius-large);
		color: var(--color-ink);
		font-size: var(--text-lead);
		line-height: 1.4;
		text-align: center;
		overflow-wrap: anywhere;
		opacity: 0;
		transition:
			opacity 180ms ease,
			display 180ms allow-discrete,
			overlay 180ms allow-discrete;

		&:popover-open {
			display: grid;
			justify-items: center;
			gap: var(--space-3);
			opacity: 1;
			animation: appear 280ms cubic-bezier(0.22, 1, 0.36, 1);
		}
	}

	.with-word {
		width: min(400px, 100vw - 2 * var(--page-edge));
		padding: var(--space-6) var(--space-5);

		/* Frosted glass: the page stays in sight, only a little soft */
		&::backdrop {
			background-color: rgb(251 250 246 / 34%);
			backdrop-filter: blur(2.5px);
			opacity: 0;
			transition:
				opacity 220ms ease,
				display 220ms allow-discrete,
				overlay 220ms allow-discrete;
		}

		&:popover-open::backdrop {
			opacity: 1;

			@starting-style {
				opacity: 0;
			}
		}

		.text {
			color: var(--color-faded-ink);
			font-size: var(--text-body);
		}
	}

	.mark {
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border-radius: 50%;
		background-color: var(--color-sun-red);
		color: var(--color-on-sun-red);
		animation: press 360ms 80ms cubic-bezier(0.3, 1.5, 0.5, 1) backwards;
	}

	/* A long word gets smaller, so it stays in one row */
	.written {
		font-size: min(96px, 300px / var(--letters), 68vw / var(--letters));
		line-height: 1.05;
		white-space: nowrap;
	}

	.sound {
		font-size: 22px;
	}

	.with-word .meaning {
		font-size: 26px;
		line-height: 1.2;
	}

	@keyframes appear {
		from {
			opacity: 0;
			transform: scale(0.96);
		}
	}

	@keyframes press {
		from {
			opacity: 0;
			transform: scale(1.5);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.toast:popover-open,
		.mark {
			animation: none;
		}
	}
</style>
