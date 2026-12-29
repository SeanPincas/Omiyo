<!-- A small square to tick, with a few words beside it. For a setting that works right away: Switch. -->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
		checked: boolean;
	}

	let { children, checked = $bindable() }: Props = $props();
</script>

<label class="checkbox">
	<input type="checkbox" bind:checked />
	{@render children()}
</label>
