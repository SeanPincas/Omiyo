<!-- The top of the public pages. Always washi white, with a thin line under it once you scroll. -->
<script lang="ts">
	import { useClerkContext } from 'svelte-clerk/client';
	import { resolve } from '$app/paths';
	import { CloseIcon, MenuIcon } from '#lib/components/ui/appIcons.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import Logo from '#lib/components/ui/Logo.svelte';
	import ProfileLink from '#lib/features/auth/ProfileLink.svelte';

	const links = [
		{ to: '#features', text: 'Features' },
		{ to: '#how-it-works', text: 'How it works' },
		{ to: '#review', text: 'Review' }
	];

	const clerk = useClerkContext();
	const signedIn = $derived(!!clerk.auth.userId);

	let scrollY = $state(0);
	let menuOpen = $state(false);
	let menuButton = $state<HTMLElement>();

	function press(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !menuOpen) return;
		menuOpen = false;
		menuButton?.querySelector('button')?.focus();
	}
</script>

<svelte:window bind:scrollY onkeydown={press} />

<header class={{ lined: scrollY > 8 || menuOpen }}>
	<div class="page-width bar">
		<a class="home" href={resolve('/(public)')}><Logo /></a>

		<nav class="wide" aria-label="Main">
			{#each links as link (link.to)}<a href={link.to}>{link.text}</a>{/each}
		</nav>

		<div class="actions">
			{#if signedIn}
				<div class="wide profile"><ProfileLink pictureOnly /></div>
				<div class="start">
					<Button small href={resolve('/(app)/home')}>Open journal</Button>
				</div>
			{:else}
				<a class="wide" href={resolve('/(public)/signin')}> Sign in </a>
				<div class="start">
					<Button small href={resolve('/(public)/signin?register')}>Start learning</Button>
				</div>
			{/if}
			<div class="menu-button" bind:this={menuButton}>
				<IconButton
					icon={menuOpen ? CloseIcon : MenuIcon}
					label={menuOpen ? 'Close menu' : 'Menu'}
					expanded={menuOpen}
					onclick={() => (menuOpen = !menuOpen)}
				/>
			</div>
		</div>
	</div>

	{#if menuOpen}
		<nav class="menu page-width" aria-label="Menu">
			{#each links as link (link.to)}
				<a href={link.to} onclick={() => (menuOpen = false)}>{link.text}</a>
			{/each}
			{#if signedIn}
				<div class="menu-profile"><ProfileLink /></div>
			{:else}
				<a href={resolve('/(public)/signin')}>Sign in</a>
				<a class="start-link" href={resolve('/(public)/signin?register')}> Start learning </a>
			{/if}
		</nav>
	{/if}
</header>

<style>
	header {
		position: fixed;
		z-index: 20;
		inset: 0 0 auto;
		border-bottom: 1px solid transparent;
		background-color: var(--color-old-white);
		transition: border-color 200ms ease;

		&.lined {
			border-color: var(--color-line);
		}
	}

	a {
		color: inherit;
		text-decoration: none;

		&:hover {
			color: var(--color-sun-red-dark);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 3px;
		}
	}

	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding-block: var(--space-2);
	}

	.home {
		display: flex;
		padding: 2px 0;
	}

	.wide {
		display: none;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	/* Small phones have it in the menu instead. */
	.start {
		display: none;

		@media (min-width: 400px) {
			display: block;
		}
	}

	.menu {
		display: grid;
		padding-bottom: var(--space-4);
		font-size: var(--text-lead);
		font-weight: 500;

		a {
			padding: 13px 0;
			border-top: 1px solid var(--color-line);
		}
	}

	.menu-profile {
		padding: var(--space-2) 0;
		border-top: 1px solid var(--color-line);
	}

	.start-link {
		color: var(--color-sun-red-dark);

		@media (min-width: 400px) {
			display: none;
		}
	}

	@media (min-width: 768px) {
		.menu,
		.menu-button {
			display: none;
		}

		nav.wide {
			display: flex;
			gap: clamp(20px, 2.8vw, 32px);
		}

		a.wide,
		.profile {
			display: block;
		}

		.wide,
		.wide a {
			padding: var(--space-2) 0;
			font-size: 16px;
			font-weight: 500;
		}

		nav.wide {
			padding: 0;
		}

		.actions {
			gap: var(--space-5);

			&:has(.profile) {
				gap: var(--space-2);
			}
		}
	}

	@media (prefers-reduced-motion: reduce) {
		header {
			transition: none;
		}
	}
</style>
