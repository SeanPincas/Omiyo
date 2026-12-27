<!--
	Logging in and creating an account, on a hanging scroll. The sign-in page and the popup on the
	landing page both show this one. Clerk builds the form inside it.
-->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { SignIn, SignUp } from 'svelte-clerk/client';
	import { resolve } from '$app/paths';
	import { CloseIcon } from '#lib/components/ui/appIcons.ts';
	import HangingScroll from '#lib/components/ui/HangingScroll.svelte';
	import IconButton from '#lib/components/ui/IconButton.svelte';
	import LinkTabs from '#lib/components/ui/LinkTabs.svelte';
	import Logo from '#lib/components/ui/Logo.svelte';
	import { ROLL_TIME } from '#lib/components/ui/rollTime.ts';

	interface Props {
		creating: boolean;
		/** Where to go after signing in */
		next: string;
		/** They opened a page that needs an account */
		askedToSignIn?: boolean;
		/** Changes the tab */
		onswitch: (creating: boolean) => void;
		/** Only in the popup */
		onclose?: () => void;
	}

	let { creating, next, askedToSignIn = false, onswitch, onclose }: Props = $props();

	/** The form on the paper. It changes while the scroll is rolled up, so nobody sees it change. */
	let shown = $state(untrack(() => creating));
	const rolled = $derived(shown !== creating);
	$effect(() => {
		if (!rolled) return;
		const timer = setTimeout(
			() => (shown = creating),
			prefersReducedMotion.current ? 0 : ROLL_TIME + 60
		);
		return () => clearTimeout(timer);
	});

	/** Clerk's form comes from its own servers, so it can fail while the page works */
	const LONG_WAIT = 12_000;
	let slow = $state(false);
	onMount(() => {
		const timer = setTimeout(() => (slow = true), LONG_WAIT);
		return () => clearTimeout(timer);
	});

	// The addresses remember where the visitor was going
	const goingTo = $derived(askedToSignIn ? `next=${encodeURIComponent(next)}` : '');
	const logIn = $derived(resolve('/(public)/signin') + (goingTo && `?${goingTo}`));
	const signUp = $derived(resolve('/(public)/signin') + '?register' + (goingTo && `&${goingTo}`));
	const tabs = $derived([
		{
			text: 'Log in',
			href: logIn,
			current: !creating,
			onpick: () => onswitch(false)
		},
		{
			text: 'Register',
			href: signUp,
			current: creating,
			onpick: () => onswitch(true)
		}
	]);
</script>

<div class="scroll">
	<HangingScroll {rolled}>
		<div class="paper">
			{#if onclose}
				<div class="close">
					<IconButton icon={CloseIcon} label="Close" onclick={onclose} />
				</div>
				<div class="logo"><Logo size={34} /></div>
			{:else}
				<a class="logo logo-link" href={resolve('/(public)')}><Logo size={34} /></a>
			{/if}
			<h1>{shown ? 'Start your journal' : 'Log in to your journal'}</h1>
			{#if askedToSignIn}
				<p class="asked">{shown ? 'Register to continue.' : 'Log in to continue.'}</p>
			{/if}
			<LinkTabs label="Log in or register" {tabs} />
			<div class="form">
				<p class="loading" role="status">
					{slow ? 'The form is not loading. Check your connection, then refresh.' : 'Loading…'}
				</p>
				{#if shown}
					<SignUp
						routing="hash"
						signInUrl={logIn}
						forceRedirectUrl={next}
						signInForceRedirectUrl={next}
					/>
				{:else}
					<SignIn
						routing="hash"
						signUpUrl={signUp}
						forceRedirectUrl={next}
						signUpForceRedirectUrl={next}
					/>
				{/if}
			</div>
		</div>
	</HangingScroll>
</div>

<style>
	.scroll {
		--rod: clamp(14px, 2.2svh, 20px);
		--cloth: clamp(18px, 3.2svh, 34px) clamp(10px, 1vw, 16px);

		container-type: inline-size;
		width: min(100vw - 48px, clamp(460px, 32vw, 580px));
	}

	.paper {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: clamp(6px, 1.5svh, 18px);
		padding: clamp(12px, 2.6svh, 34px) clamp(14px, 5vw, 44px) clamp(12px, 2.2svh, 28px);
	}

	.logo {
		justify-self: center;
	}

	h1 {
		font-size: clamp(20px, min(3.9svh, 6.6cqi), 38px);
		line-height: 1.2;
		text-align: center;
	}

	.asked {
		justify-self: center;
		font-size: var(--text-small);
		text-align: center;
		color: var(--color-soft-ink);
	}

	/* As tall as the register form, the longer one, so the scroll keeps its height while it loads and
	   when the form changes */
	.form {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		min-height: min(208px + 28.7svh, 480px);
		padding-top: var(--space-2);
	}

	.loading {
		color: var(--color-faded-ink);
		text-align: center;
	}

	.form:has(:global(.cl-cardBox)) .loading {
		display: none;
	}

	.close {
		position: absolute;
		top: var(--space-2);
		right: var(--space-2);
	}
</style>
