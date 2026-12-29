<!--
	On phones and tablets the add-word card is folded away behind a button in the middle, and slides
	down in its place. An X in its corner folds it away again. On wider screens there is no button, and the card is always open.
-->
<script lang="ts">
	import { tick, type Snippet } from 'svelte';
	import { CloseIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		open: boolean;
		/** The tutorial opens the card itself, at once and without the button */
		always: boolean;
		children: Snippet;
	}

	let { open = $bindable(), always, children }: Props = $props();

	let row = $state<HTMLElement>();
	let closeButton = $state<HTMLElement>();

	/** The button that was tapped goes away, so the keyboard goes on at the one that takes over. */
	async function fold(opens: boolean) {
		open = opens;
		await tick();
		const next = opens ? closeButton : row?.querySelector('button');
		next?.focus({ preventScroll: true });
	}
</script>

{#if !always}
	<div class="row" bind:this={row}>
		{#if open}
			<span class="title" aria-hidden="true">Add a word</span>
		{:else}
			<Button onclick={() => void fold(true)}>Add a word</Button>
		{/if}
	</div>
{/if}
<div class={['fold', { open: open || always, always }]}>
	<div class="card">
		{#if !always}
			<button
				type="button"
				class="close"
				aria-label="Close"
				bind:this={closeButton}
				onclick={() => void fold(false)}
			>
				<Icon icon={CloseIcon} size={24} />
			</button>
		{/if}
		{@render children()}
	</div>
</div>

<style>
	.row {
		display: grid;
		place-content: center;
	}

	/* On phones the card has no room for its title */
	.title {
		font-size: 24px;
		font-weight: 500;

		@media (min-width: 768px) {
			display: none;
		}
	}

	.fold,
	.card {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}

	@media (min-width: 1024px) {
		.row,
		.close {
			display: none;
		}
	}

	@media (max-width: 1023px) {
		.row {
			min-height: 48px;
		}

		.close {
			position: absolute;
			z-index: 1;
			top: calc(var(--space-3) + 4px);
			right: 4px;
			display: grid;
			place-items: center;
			width: 44px;
			height: 44px;
			padding: 0;
			border: 0;
			background: none;
			color: inherit;
			cursor: pointer;

			&:hover {
				color: var(--color-sun-red-dark);
			}

			&:focus-visible {
				outline: 2px solid var(--color-sun-red);
				outline-offset: -4px;
			}
		}

		/* The row grows, and only what is inside it can be seen. Closed, nothing in it can be reached. */
		.fold {
			grid-template-rows: 0fr;
			visibility: hidden;
			transition:
				grid-template-rows 250ms cubic-bezier(0.22, 1, 0.36, 1),
				visibility 250ms;
		}

		/* It hangs at its lower edge, so it comes down from behind the row above */
		.card {
			position: relative;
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
