<!-- The To learn tab on the right edge, and the list of words for later that slides in from there. -->
<script lang="ts">
	import { CloseIcon, ToLearnIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import type { Category, ToLearnPage, ToLearnWord } from '#lib/types/backend.ts';
	import AddToWords from './AddToWords.svelte';
	import ToLearnList from './ToLearnList.svelte';

	interface Props {
		/** Nothing when it could not be loaded. The words of the page are still there then. */
		list?: ToLearnPage;
		categories: Category[];
	}

	let { list, categories }: Props = $props();

	const id = $props.id();
	let dialog: HTMLDialogElement;
	let adding = $state.raw<ToLearnWord>();

	const close = () => dialog.close();
	/** Also for the preview beside the words */
	export const show = () => dialog.showModal();
</script>

{#snippet number()}
	{#if list?.total}<span class="number">{list.total}</span>{/if}
{/snippet}

<button type="button" class="edge-tab edge-tab-right open" aria-haspopup="dialog" onclick={show}>
	<Icon icon={ToLearnIcon} size={20} /><span class="edge-tab-text">To learn</span>
	{@render number()}
</button>

<dialog
	bind:this={dialog}
	aria-labelledby="{id}-title"
	onpointerdown={(event) => event.target === dialog && close()}
>
	<button type="button" class="edge-tab edge-tab-right close" onclick={close}>
		<Icon icon={CloseIcon} size={20} /><span class="edge-tab-text">Close</span>
	</button>
	<div class="card">
		<div class="box-top">
			<h2 id="{id}-title">To learn</h2>
			{@render number()}
		</div>
		{#if !list}
			<p>The list could not be loaded. Please try again later.</p>
		{:else if list.items.length}
			<ToLearnList words={list.items} onadd={(word: ToLearnWord) => (adding = word)} />
		{:else}
			<p>Nothing here yet. Words for later will wait here.</p>
		{/if}
	</div>
</dialog>

<Modal open={!!adding} title="Add to your words" onclose={() => (adding = undefined)}>
	{#if adding}<AddToWords word={adding} {categories} onclose={() => (adding = undefined)} />{/if}
</Modal>

<style>
	/* Phones and tablets: on the line of the title, like Stats on Home */
	.open {
		position: absolute;
		z-index: 15;
		top: var(--top);
		right: 0;
		min-height: 48px;
	}

	dialog {
		position: fixed;
		inset: 0 0 0 auto;
		width: min(440px, 100vw - 56px); /* The tab to close it stands beside it */
		max-width: none;
		height: 100%;
		max-height: none;
		margin: 0;
		padding: 0;
		overflow: visible;
		border: 0;
		background: none;
		color: inherit;
		translate: calc(100% + 60px) 0;
		outline: none; /* The browser focuses it when it opens. A ring around everything would say nothing. */
		transition:
			translate 250ms cubic-bezier(0.22, 1, 0.36, 1),
			overlay 250ms allow-discrete,
			display 250ms allow-discrete;

		&[open] {
			translate: 0 0;
			transition-duration: 400ms;

			@starting-style {
				translate: calc(100% + 60px) 0;
			}
		}

		&::backdrop {
			background: rgb(36 35 33 / 0%);
			transition:
				background-color 250ms,
				overlay 250ms allow-discrete,
				display 250ms allow-discrete;
		}

		&[open]::backdrop {
			background: rgb(36 35 33 / 40%);

			@starting-style {
				background: rgb(36 35 33 / 0%);
			}
		}
	}

	.card {
		--box-space: 14px;

		height: 100%;
		padding: var(--space-5) clamp(14px, 4vw, 26px);
		overflow: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		border-left: 1.5px solid var(--color-practice-edge);
		background-color: var(--color-sheet);
		box-shadow: var(--shadow-floating);
	}

	.box-top {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	h2 {
		font-size: 25px;
		line-height: 1.2;
	}

	.card > p {
		padding: var(--space-5) 0;
		color: var(--color-faded-ink);
	}

	.close {
		position: absolute;
		top: 14px;
		right: 100%;
	}

	@media (min-width: 1024px) {
		.open {
			position: fixed;
			top: 50%;
			padding-right: 20px; /* Room for the brush scrollbar */
			translate: 0 -50%;
		}

		.close {
			top: 50%;
			translate: 0 -50%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		dialog,
		dialog[open],
		dialog::backdrop {
			transition: none;
		}
	}
</style>
