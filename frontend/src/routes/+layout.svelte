<script lang="ts">
	import '@fontsource-variable/literata/opsz.css';
	import '@fontsource/ibm-plex-sans-jp/300.css';
	import '@fontsource/ibm-plex-sans-jp/400.css';
	import '#lib/styles/index.scss';
	import { ClerkProvider } from 'svelte-clerk/client';
	import { PUBLIC_CLERK_PUBLISHABLE_KEY } from '$app/env/public';
	import favicon from '#lib/assets/favicon.svg';
	import BrushScrollbar from '#lib/components/layout/brushScrollbar/BrushScrollbar.svelte';
	import OnScreenKeyboard from '#lib/features/keyboard/OnScreenKeyboard.svelte';
	import { clerkLook } from '#lib/features/auth/clerkLook.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>

<ClerkProvider
	publishableKey={PUBLIC_CLERK_PUBLISHABLE_KEY}
	initialState={data.initialState}
	appearance={clerkLook}
	signInUrl="/signin"
	signUpUrl="/signin?register"
	afterSignOutUrl="/"
>
	{@render children()}
	<BrushScrollbar />
	<OnScreenKeyboard />
</ClerkProvider>
