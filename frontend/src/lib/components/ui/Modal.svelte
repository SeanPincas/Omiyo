<!-- A dialog over the page, on a sheet of practice paper with a double red edge. Escape, the X and a click beside
	it close it. The content is only made while it is open, so a form always starts fresh. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { CloseIcon } from './appIcons.ts';
	import Icon from './Icon.svelte';

	interface Props {
		open: boolean;
		title: string;
		/** "open" is wide, without a title bar. The title is then only read aloud. "washi" is the same, as a
			box of white compartments. */
		look?: 'form' | 'open' | 'washi';
		/** Its shape on phones. "center" is short, for a question or a few choices. "sheet" comes up from below, to
			read or write something. "full" fills the screen under the navbar, only for a long form. */
		phone?: 'center' | 'sheet' | 'full';
		/** For keys beside Escape, such as the arrows */
		onkeydown?: (event: KeyboardEvent) => void;
		children: Snippet;
		onclose: () => void;
	}

	let {
		open,
		title,
		look = 'form',
		phone = 'center',
		children,
		onkeydown,
		onclose
	}: Props = $props();

	const id = $props.id();
	let dialog: HTMLDialogElement;

	$effect(() => {
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	class={[
		look === 'washi' ? 'open washi washi-box' : ['red-lines', look],
		phone,
		phone === 'full' && 'under-navbar'
	]}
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
		overflow: hidden auto;
		color: inherit;

		&[open] {
			animation: appear 250ms cubic-bezier(0.22, 1, 0.36, 1);
		}

		&::backdrop {
			background: rgb(36 35 33 / 48%);
		}
	}

	/* A window can hold another one, so these look only at their own parts */
	.open {
		width: min(1060px, 100vw - 32px);

		> .content > .top {
			position: absolute;
			z-index: 1;
			top: 14px;
			right: 22px;
			margin: 0;
		}

		> .content > .top > h2 {
			position: absolute;
			overflow: hidden;
			width: 1px;
			height: 1px;
			clip-path: inset(50%);
		}
	}

	.washi {
		> .content {
			padding: 14px;
		}

		> .content > .top {
			top: 28px;
			right: 34px;
		}
	}

	@keyframes rise {
		from {
			translate: 0 40px;
			opacity: 0;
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

	@media (max-width: 767px) {
		.content,
		.washi > .content {
			padding: 16px 16px calc(16px + env(safe-area-inset-bottom));
		}

		.open > .content > .top {
			top: 14px;
			right: 18px;
		}

		/* As high as what is in it */
		.center {
			max-height: calc(100dvh - 2 * var(--navbar));
		}

		/* From below, as wide as the screen */
		.sheet {
			width: 100%;
			max-width: none;
			max-height: calc(100dvh - var(--navbar) - 16px);
			margin: auto 0 0;
			border: 0;
			border-radius: 20px 20px 0 0;
			box-shadow: none;

			&[open] {
				animation-name: rise;
			}
		}

		/* What is inside can take all of the height */
		.full {
			width: 100%;
			max-width: none;
			height: calc(100dvh - var(--navbar));
			max-height: none;
			margin: var(--navbar) 0 0;
			border: 0;
			border-radius: 0;
			box-shadow: none;

			&[open] {
				animation-name: rise;
			}

			/* The navbar stays light */
			&::backdrop {
				background: linear-gradient(transparent var(--navbar), rgb(36 35 33 / 48%) 0);
			}

			> .content {
				display: flex;
				flex-direction: column;
				min-height: 100%;
			}
		}
	}

	@media (prefers-reduced-motion: reduce) {
		dialog[open] {
			animation: none;
		}
	}
</style>
