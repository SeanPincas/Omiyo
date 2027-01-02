<!-- A column title that sorts the table. The order is in the address, so it is a link. The icon shows the
	way it sorts, and is red while this column is in use. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { AppIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { queryAddress, type WordQuery, type WordSort } from '../wordQuery.ts';

	interface Props {
		text: string;
		query: WordQuery;
		/** The order after a click */
		sort: WordSort;
		/** What the click does, such as "Meaning, A to Z" */
		hint: string;
		icon: AppIcon;
		/** This column sorts the table now */
		current: boolean;
	}

	let { text, query, sort, hint, icon, current }: Props = $props();
</script>

<a
	href="{resolve('/(app)/words')}{queryAddress(query, { sort })}"
	class={{ current }}
	title={hint}
	data-sveltekit-reset="false"
>
	{text}<Icon {icon} size={17} />
</a>

<style>
	a {
		display: inline-flex;
		align-items: center;
		gap: 3px;
		min-height: 32px;
		border-radius: 4px;
		color: inherit;
		text-decoration: none;
		white-space: nowrap;

		> :global(.icon) {
			flex: none;
			opacity: 0.45;
		}

		&:hover {
			color: var(--color-sun-red-dark);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 2px;
		}
	}

	.current {
		color: var(--color-sun-red);

		> :global(.icon) {
			opacity: 1;
		}
	}
</style>
