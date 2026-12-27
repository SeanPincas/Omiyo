<!-- Shows what toast.show() says. Put it once in a layout. It floats above dialogs too. -->
<script lang="ts">
	import { SuccessIcon, WarningIcon } from './appIcons.ts';
	import Icon from './Icon.svelte';
	import { toast } from './toast.svelte.ts';

	let box: HTMLDivElement;

	$effect(() => {
		// Opened again for every message, so it is always on top
		box.hidePopover();
		if (toast.current) box.showPopover();
	});
</script>

<div bind:this={box} class="toast" popover="manual" role="status">
	{#if toast.current}
		<span class={['mark', toast.current.kind]}>
			<Icon icon={toast.current.kind === 'success' ? SuccessIcon : WarningIcon} size={24} />
		</span>
		<span>{toast.current.text}</span>
	{/if}
</div>

<style>
	.toast {
		position: fixed;
		inset: 0;
		max-width: min(420px, 100vw - 2 * var(--page-edge));
		width: fit-content;
		height: fit-content;
		margin: auto;
		padding: var(--space-4) var(--space-5);
		border: 0;
		border-radius: var(--radius-large);
		background-color: var(--color-ink);
		color: var(--color-on-ink);
		box-shadow: var(--shadow-floating);
		font-size: var(--text-lead);
		line-height: 1.4;

		&:popover-open {
			display: flex;
			align-items: center;
			gap: var(--space-3);
			animation: appear 200ms cubic-bezier(0.22, 1, 0.36, 1);
		}
	}

	.mark {
		display: flex;
		color: var(--color-sun-red-pale);
	}

	@keyframes appear {
		from {
			opacity: 0;
			transform: scale(0.96);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.toast:popover-open {
			animation: none;
		}
	}
</style>
