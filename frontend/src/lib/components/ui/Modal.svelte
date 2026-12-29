<!-- A dialog over the page, on a sheet of practice paper with a double red edge. Escape, the X and a click beside it close it. The content is only made
	while it is open, so a form always starts fresh. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { CloseIcon } from './appIcons.ts';
	import Icon from './Icon.svelte';

	interface Props {
		open: boolean;
		title: string;
		/** "open" is wide, without a title bar. The title is then only read aloud. */
		look?: 'form' | 'open';
		/** For keys beside Escape, such as the arrows */
		onkeydown?: (event: KeyboardEvent) => void;
		children: Snippet;
		onclose: () => void;
	}

	let { open, title, look = 'form', children, onkeydown, onclose }: Props = $props();

	const id = $props.id();
	let dialog: HTMLDialogElement;

	$effect(() => {
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	class={look}
	aria-labelledby="{id}-title"
	{onclose}
	{onkeydown}
	onpointerdown={(event) => event.target === dialog && onclose()}
>
	{#if open}
		<div class="content">
			<div class="top">
				<h2 id="{id}-title">{title}</h2>
				<button type="button" aria-label="Close" onclick={onclose}>
					<Icon icon={CloseIcon} size={24} />
				</button>
			</div>
			{@render children()}
		</div>
	{/if}
</dialog>

<style>
	dialog {
		width: min(520px, 100vw - 32px);
		max-height: calc(100svh - 32px);
		padding: 0;
		overflow: auto;
		border: 1.5px solid var(--color-practice-edge);
		background-color: var(--color-sheet);
		color: inherit;
		box-shadow:
			inset 0 0 0 5px var(--color-sheet),
			inset 0 0 0 6px var(--color-practice-line-pale),
			var(--shadow-floating);

		&[open] {
			animation: appear 250ms cubic-bezier(0.22, 1, 0.36, 1);
		}

		&::backdrop {
			background: rgb(36 35 33 / 48%);
		}
	}

	.open {
		width: min(1060px, 100vw - 32px);

		.top {
			position: absolute;
			z-index: 1;
			top: 14px;
			right: 22px;
			margin: 0;
		}

		h2 {
			position: absolute;
			clip-path: inset(50%);
		}
	}

	:global(html:has(dialog[open])) {
		overflow: hidden;
	}

	.content {
		padding: var(--space-5);
	}

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: var(--space-4);
	}

	button {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		margin: -8px -10px -8px 0;
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: inherit;
		cursor: pointer;

		&:hover {
			color: var(--color-sun-red-dark);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
		}
	}

	@keyframes appear {
		from {
			opacity: 0;
			transform: scale(0.96);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		dialog[open] {
			animation: none;
		}
	}
</style>
