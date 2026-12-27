<!-- Logging in and registering, at one address. The tabs change the form without leaving the page. -->
<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { clearHash } from '#lib/features/auth/clearHash.ts';
	import { rememberRegister } from '#lib/features/auth/registerCookie.ts';
	import SignInPage from '#lib/features/auth/SignInPage.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	let creating = $state(untrack(() => data.creating));

	function open(register: boolean) {
		creating = register;
		rememberRegister(register);
	}

	afterNavigate(() => {
		open(data.creating);
		// ?register has done its work. The rest stays, because Clerk may keep its place there.
		const address = new URL(location.href);
		if (!address.searchParams.has('register')) return;
		address.searchParams.delete('register');
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- the same page
		void replaceState(address, page.state);
	});
	// Forgets the tab when they leave for another page of Omiyo
	onMount(() => () => rememberRegister(false));
</script>

<svelte:head><title>{creating ? 'Register' : 'Log in'} | Omiyo</title></svelte:head>

<SignInPage
	{creating}
	next={data.next}
	askedToSignIn={data.askedToSignIn}
	onswitch={(register: boolean) => {
		clearHash();
		open(register);
	}}
/>
