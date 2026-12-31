<!-- A quiet red link or button with an arrow, such as "Open all words". -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { NextIcon } from './appIcons.ts';
	import Icon from './Icon.svelte';

	/** With `href` it is a link. Pass a resolved address. */
	let {
		href,
		onclick,
		expanded,
		children
	}: {
		href?: string;
		onclick?: () => void;
		expanded?: boolean;
		children: Snippet;
	} = $props();
</script>

{#if href}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- the page resolves it -->
	<a class="more" {href}>{@render children()} <Icon icon={NextIcon} size={18} /></a>
{:else}
	<button class="more" type="button" aria-expanded={expanded} {onclick}>
		{@render children()}
	</button>
{/if}

<style>
	.more {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		width: fit-content;
		min-height: 32px;
		margin-block: -5px; /* So the space around it is counted from its letters */
		padding: 0;
		border: 0;
		background: none;
		color: var(--color-sun-red);
		font: inherit;
		font-weight: 600;
		text-decoration: none;
		cursor: pointer;

		&:hover {
			color: var(--color-sun-red-dark);
			text-decoration: underline;
			text-underline-offset: 4px;
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 3px;
		}
	}

	/* Large enough for a finger, without taking more room */
	@media (pointer: coarse) {
		.more {
			position: relative;

			&::after {
				content: '';
				position: absolute;
				inset: -7px 0;
			}
		}
	}
</style>
