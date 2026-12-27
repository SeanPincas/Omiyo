<script lang="ts">
	import AppHeader from '#lib/components/layout/AppHeader.svelte';
	import Toast from '#lib/components/ui/Toast.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<div class="app">
	<AppHeader />
	{@render children()}
</div>
<Toast />
