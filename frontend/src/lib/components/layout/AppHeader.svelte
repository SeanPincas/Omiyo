<!-- The top of every signed-in page: the pages, and a menu with the profile, settings and log out. -->
<script lang="ts">
	import { useClerkContext } from 'svelte-clerk/client';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import {
		AccountIcon,
		CloseIcon,
		LogOutIcon,
		MenuIcon,
		SettingsIcon
	} from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Logo from '#lib/components/ui/Logo.svelte';
	import { nameOf } from '#lib/features/auth/nameOf.ts';

	const pages = [
		{ href: resolve('/(app)/home'), text: 'Home' },
		{ href: resolve('/(app)/words'), text: 'Words' },
		{ href: resolve('/(app)/practice'), text: 'Practice' }
	];

	const context = useClerkContext();
	const user = $derived(context.user);
	const name = $derived(user ? nameOf(user) : 'Your journal');
	const email = $derived(user?.primaryEmailAddress?.emailAddress);

	let open = $state(false);
	let account: HTMLDivElement;
	let menuButton: HTMLButtonElement;

	function closeOutside(event: PointerEvent) {
		if (!account.contains(event.target as Node)) open = false;
	}

	function press(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !open) return;
		open = false;
		menuButton.focus();
	}
</script>

<svelte:window onkeydown={press} onpointerdown={closeOutside} />

{#snippet picture()}
	<span class="picture">
		{#if user?.imageUrl}
			<img src={user.imageUrl} alt="" referrerpolicy="no-referrer" />
		{:else}
			<Icon icon={AccountIcon} size={18} />
		{/if}
	</span>
{/snippet}

{#snippet links()}
	{#each pages as { href, text } (href)}
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- resolved above -->
		<a {href} aria-current={page.url.pathname === href ? 'page' : undefined}>{text}</a>
	{/each}
{/snippet}

<header>
	<div class="page-width bar">
		<a class="home" href={resolve('/(app)/home')} aria-label="Omiyo, Home"><Logo /></a>
		<nav class="wide" aria-label="Main">{@render links()}</nav>

		<div class="account" bind:this={account}>
			<button
				bind:this={menuButton}
				type="button"
				aria-label="Menu"
				aria-expanded={open}
				onclick={() => (open = !open)}
			>
				<span class="name">{name}</span>
				{@render picture()}
				<span class="button button-main button-square">
					<Icon icon={open ? CloseIcon : MenuIcon} size={24} />
				</span>
			</button>

			{#if open}
				<div class="card red-lines">
					<div class="profile">
						{@render picture()}
						<div>
							<strong>{name}</strong>
							{#if email}<span class="email">{email}</span>{/if}
						</div>
					</div>
					<!-- A click on any of them leads somewhere, so the menu closes -->
					<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
					<div class="choices" onclick={() => (open = false)}>
						<nav class="narrow" aria-label="Pages">{@render links()}</nav>
						<a href={resolve('/(app)/settings')}><Icon icon={SettingsIcon} />Settings</a>
						<button type="button" onclick={() => context.clerk?.signOut({ redirectUrl: '/' })}>
							<Icon icon={LogOutIcon} />Log out
						</button>
					</div>
				</div>
			{/if}
		</div>
	</div>
</header>

<style>
	header {
		position: relative;
		z-index: 20;
		border-bottom: 1px solid var(--color-line);
		background-color: var(--color-old-white);
	}

	/* Phones: a window opens under the navbar, so it is in sight then, also far down the page */
	@media (max-width: 767px) {
		:global(html:has(dialog.under-navbar[open])) header {
			position: sticky;
			top: 0;
		}
	}

	.bar {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		column-gap: var(--space-4);
		min-height: calc(var(--navbar) - 1px);
	}

	a,
	button {
		color: inherit;
		font: inherit;
		text-decoration: none;

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 3px;
		}
	}

	.home {
		display: flex;
		justify-self: start;
	}

	.wide {
		display: none;
		gap: clamp(24px, 2.6vw, 40px);
		font-size: 18px;

		a {
			padding: 6px 0 3px;
			border-bottom: 3px solid transparent;

			&:hover {
				color: var(--color-sun-red-dark);
			}

			&[aria-current] {
				border-color: var(--color-sun-red);
				font-weight: 600;
			}
		}
	}

	.account {
		position: relative;
		grid-column: 3;

		> button {
			display: flex;
			align-items: center;
			gap: var(--space-3);
			min-height: 44px;
			margin-left: auto;
			padding: 0;
			border: 0;
			background: none;
			cursor: pointer;

			&:hover {
				color: var(--color-sun-red-dark);
			}
		}
	}

	.name {
		display: none;
		/* Wide enough for most names in one row. It must not reach the pages in the middle. */
		max-width: clamp(8em, 17vw, 17em);
		overflow: hidden;
		line-height: 1.22;
		text-align: right;
		text-wrap: balance;
		overflow-wrap: anywhere;
		/* A long name goes on in a second and third row */
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
	}

	/* A red ring, like the sun in the logo */
	.picture {
		flex: none;
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		overflow: hidden;
		border: 2px solid var(--color-sun-red);
		border-radius: 50%;
		background-color: var(--color-selected);
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.card {
		position: absolute;
		top: calc(100% + 8px);
		right: 0;
		width: min(290px, 100vw - 2 * var(--page-edge));
		border-radius: var(--radius-large);
		animation: open 200ms cubic-bezier(0.22, 1, 0.36, 1);
		transform-origin: 100% 0;
	}

	.profile {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		/* The line below it ends at the red line inside the card */
		margin: 0 6px;
		padding: var(--space-4) 14px;
		border-bottom: 1px solid var(--color-practice-line-pale);
		line-height: 1.35;

		div {
			display: grid;
			min-width: 0;
		}

		.picture {
			width: 48px;
			height: 48px;
		}
	}

	strong,
	.email {
		overflow: hidden;
		font-weight: 600;
		text-overflow: ellipsis;
	}

	.email {
		color: var(--color-faded-ink);
		font-size: var(--text-small);
		font-weight: 400;
	}

	.choices {
		padding: 10px;

		a,
		button {
			display: flex;
			align-items: center;
			gap: var(--space-3);
			width: 100%;
			min-height: 46px;
			padding: 0 var(--space-3);
			border: 0;
			border-radius: var(--radius);
			background: none;
			text-align: left;
			cursor: pointer;

			&:hover {
				background-color: var(--color-selected);
			}

			&[aria-current] {
				font-weight: 600;
			}
		}
	}

	@keyframes open {
		from {
			opacity: 0;
			transform: scale(0.97);
		}
	}

	@media (min-width: 768px) {
		.wide {
			display: flex;
		}

		.narrow {
			display: none;
		}

		.name {
			display: -webkit-box;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card {
			animation: none;
		}
	}
</style>
