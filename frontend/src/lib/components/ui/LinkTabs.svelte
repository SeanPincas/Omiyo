<!-- Two or three pages that belong together, shown as tabs. Each tab is a link. -->
<script lang="ts">
	import { opensNewTab } from './linkClick.ts';

	interface Tab {
		text: string;
		/** A resolved address, such as resolve('/(public)/signin') */
		href: string;
		current: boolean;
		/** Changes the tab in place. The link still works in a new tab. */
		onpick?: () => void;
	}

	let { label, tabs }: { label: string; tabs: Tab[] } = $props();

	function pick(event: MouseEvent, { onpick }: Tab) {
		if (!onpick || opensNewTab(event)) return;
		event.preventDefault();
		onpick();
	}
</script>

<nav class="link-tabs" aria-label={label}>
	<!-- eslint-disable svelte/no-navigation-without-resolve -- the page resolves it -->
	{#each tabs as tab (tab.text)}
		<a
			href={tab.href}
			aria-current={tab.current ? 'page' : undefined}
			onclick={(event) => pick(event, tab)}
		>
			{tab.text}
		</a>
	{/each}
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
</nav>
