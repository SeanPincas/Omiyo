<!-- The label, hint and error around every field. Use it to build a new kind of field. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ErrorIcon } from './appIcons.ts';
	import Icon from './Icon.svelte';

	interface Props {
		id: string;
		label: string;
		/** A quiet note after the label, such as "if it has one". */
		note?: string;
		hint?: string;
		error?: string;
		/** Gets what the input needs for screen readers. */
		children: Snippet<[{ 'aria-invalid'?: true; 'aria-describedby'?: string }]>;
	}

	let { id, label, note, hint, error, children }: Props = $props();

	const messageId = $derived(`${id}-message`);
</script>

<div class="field">
	<label class="field-label" for={id}>
		{label}
		{#if note}<small>({note})</small>{/if}
	</label>
	{@render children({
		'aria-invalid': error ? true : undefined,
		'aria-describedby': error || hint ? messageId : undefined
	})}
	{#if error}
		<p class="field-error" id={messageId}><Icon icon={ErrorIcon} size={16} />{error}</p>
	{:else if hint}
		<p class="field-hint" id={messageId}>{hint}</p>
	{/if}
</div>
