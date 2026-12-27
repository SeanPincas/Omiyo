<!-- One line of text. Set type="search" for a search box. Japanese has its own field. -->
<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { SearchIcon } from './appIcons.ts';
	import Field from './Field.svelte';
	import Icon from './Icon.svelte';

	interface Props extends Omit<HTMLInputAttributes, 'value' | 'type' | 'id' | 'class'> {
		label: string;
		value?: string;
		type?: 'text' | 'search' | 'email';
		note?: string;
		hint?: string;
		error?: string;
	}

	let {
		label,
		value = $bindable(''),
		type = 'text',
		note,
		hint,
		error,
		...input
	}: Props = $props();

	const id = $props.id();
</script>

<Field {id} {label} {note} {hint} {error}>
	{#snippet children(message)}
		<div class="field-box">
			{#if type === 'search'}<Icon icon={SearchIcon} />{/if}
			<input {...input} {...message} {id} {type} bind:value />
		</div>
	{/snippet}
</Field>
