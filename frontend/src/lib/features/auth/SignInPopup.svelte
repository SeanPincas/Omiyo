<!-- The sign-in card over the landing page. signInPopup.svelte.ts opens it. -->
<script lang="ts">
	import { onDestroy, tick } from 'svelte';
	import { clearHash } from './clearHash.ts';
	import SignInCard from './SignInCard.svelte';
	import { signInPopup } from './signInPopup.svelte.ts';

	const HOME = '/home';

	let dialog: HTMLDialogElement;
	const open = $derived(signInPopup.tab !== null);
	/** The form waits until the address is clean */
	let ready = $state(false);

	const close = () => (signInPopup.tab = null);

	async function tidyUp() {
		close();
		ready = false;
		await tick();
		clearHash();
	}

	$effect(() => {
		if (open && !dialog.open) {
			clearHash();
			ready = true;
			dialog.showModal();
		}
		if (!open && dialog.open) dialog.close();
	});
	onDestroy(close);
</script>

<!-- Escape closes a dialog by itself. A click beside the card lands on the dialog. -->
<dialog
	bind:this={dialog}
	aria-label={signInPopup.tab === 'register' ? 'Register' : 'Log in'}
	onclose={tidyUp}
	onpointerdown={(event) => event.target === dialog && close()}
>
	{#if open && ready}
		<div class="card">
			<SignInCard
				creating={signInPopup.tab === 'register'}
				next={HOME}
				onswitch={(creating) => {
					clearHash();
					signInPopup.tab = creating ? 'register' : 'login';
				}}
				onclose={close}
			/>
		</div>
	{/if}
</dialog>

<style>
	/* As large as the window, so a tall form can scroll and the rods are not cut off */
	dialog {
		width: 100%;
		max-width: none;
		height: 100%;
		max-height: none;
		padding: clamp(8px, 1.6svh, 24px) 0;
		overflow: auto;
		border: 0;
		background: none;
		color: inherit;

		&[open] {
			display: grid;
			place-items: center;
		}

		&::backdrop {
			background: rgb(36 35 33 / 62%);
			animation: appear 200ms ease-out;
		}
	}

	:global(html:has(dialog[open])) {
		overflow: hidden;
	}

	.card {
		animation: drop 320ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	@keyframes appear {
		from {
			opacity: 0;
		}
	}

	@keyframes drop {
		from {
			opacity: 0;
			transform: translateY(-28px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card {
			animation-name: appear;
		}
	}
</style>
