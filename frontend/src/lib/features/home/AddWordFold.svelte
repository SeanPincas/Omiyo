<!--
	On phones and tablets the add-word card is folded away behind a button in the middle, and slides
	down from it. On wider screens there is no button, and the card is always open.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import Button from '#lib/components/ui/Button.svelte';

	interface Props {
		open: boolean;
		/** The tutorial opens the card itself, at once and without the button */
		always: boolean;
		children: Snippet;
	}

	let { open = $bindable(), always, children }: Props = $props();
</script>

{#if !always}
	<div class="button-row">
		<Button kind={open ? 'secondary' : 'main'} expanded={open} onclick={() => (open = !open)}>
			{open ? 'Close' : 'Add a word'}
		</Button>
	</div>
{/if}
<div class={['fold', { open: open || always, always }]}>
	<div class="card">{@render children()}</div>
</div>

<style>
	.button-row {
		display: grid;
		justify-content: center;
	}

	.fold,
	.card {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}

	@media (min-width: 1024px) {
		.button-row {
			display: none;
		}
	}

	@media (max-width: 1023px) {
		.button-row {
			min-height: 48px;
		}

		/* The row grows, and only what is inside it can be seen. Closed, nothing in it can be reached. */
		.fold {
			grid-template-rows: 0fr;
			visibility: hidden;
			transition:
				grid-template-rows 250ms cubic-bezier(0.22, 1, 0.36, 1),
				visibility 250ms;
		}

		/* It hangs at its lower edge, so it comes down from behind the button */
		.card {
			align-content: end;
			min-height: 0;
			clip-path: inset(0 -40px);
		}

		.open {
			grid-template-rows: 1fr;
			visibility: visible;
			transition-duration: 400ms;

			/* Open, the shadow and the list of categories may go over the edge */
			.card {
				padding-top: var(--space-3);
				clip-path: inset(0 -40px -600px);
				transition: clip-path 0s 400ms;
			}
		}

		.always,
		.always .card {
			transition: none;
		}

		@media (prefers-reduced-motion: reduce) {
			.fold,
			.open .card {
				transition: none;
			}
		}
	}
</style>
