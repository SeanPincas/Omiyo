<!-- Plain on purpose. The design comes in Phase 5. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from '#lib/components/ui/Logo.svelte';
</script>

<main>
	<a class="logo-link" href={resolve('/(public)')}><Logo /></a>
	<h1>{page.status === 404 ? 'This page does not exist' : 'That did not work'}</h1>
	{#if page.status !== 404}<p>{page.error?.message}</p>{/if}
	<p><a href={resolve('/(public)')}>Go to Omiyo</a></p>
</main>
