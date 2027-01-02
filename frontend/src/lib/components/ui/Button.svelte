<!--
	Every button and button-like link.
	main: the one main action. secondary: another way forward, or back.
	quiet: a small extra. remove: leads to the question before a delete. delete: only when something is lost for good.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { AppIcon } from './appIcons.ts';
	import Icon from './Icon.svelte';

	interface Props {
		children: Snippet;
		kind?: 'main' | 'secondary' | 'quiet' | 'remove' | 'delete';
		large?: boolean;
		/** For tight places, such as the bar at the top of a page */
		small?: boolean;
		/** For beside a title: lower on laptops, and only its icon on phones. */
		low?: boolean;
		/** Only its icon on phones. Screen readers still get the text. */
		shrinks?: boolean;
		icon?: AppIcon;
		/** Makes it a link. Pass a resolved address, such as resolve('/(public)/signin'). */
		href?: string;
		type?: 'button' | 'submit';
		disabled?: boolean;
		/** Shows a spinner and ignores clicks. Change the text too, such as "Saving". */
		saving?: boolean;
		onclick?: (event: MouseEvent) => void;
	}

	let {
		children,
		kind = 'main',
		large = false,
		small = false,
		low = false,
		shrinks = false,
		icon,
		href,
		type = 'button',
		disabled = false,
		saving = false,
		onclick
	}: Props = $props();

	const look = $derived([
		'button',
		`button-${kind}`,
		large && 'button-large',
		small && 'button-small',
		low && 'button-low',
		(low || shrinks) && 'button-shrinks'
	]);

	// Not `disabled` while saving: that would drop the keyboard's place on the page.
	function click(event: MouseEvent) {
		if (saving) event.preventDefault();
		else onclick?.(event);
	}
</script>

{#snippet content()}
	{#if saving}
		<span class="button-spinner" aria-hidden="true"></span>
	{:else if icon}
		<Icon {icon} />
	{/if}
	{@render children()}
{/snippet}

{#if href}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the page resolves it -->
	<a class={look} {href} {onclick}>{@render content()}</a>
{:else}
	<button class={look} {type} {disabled} aria-busy={saving || undefined} onclick={click}>
		{@render content()}
	</button>
{/if}
