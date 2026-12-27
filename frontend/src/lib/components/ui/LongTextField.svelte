<!-- Several lines of text, such as notes. Grows as you write. -->
<script lang="ts">
	import type { HTMLTextareaAttributes } from 'svelte/elements';
	import Field from './Field.svelte';

	interface Props extends Omit<HTMLTextareaAttributes, 'value' | 'id' | 'class' | 'rows'> {
		label: string;
		value?: string;
		/** Lines shown before it grows. */
		rows?: number;
		note?: string;
		hint?: string;
		error?: string;
	}

	let { label, value = $bindable(''), rows = 4, note, hint, error, ...textarea }: Props = $props();

	const id = $props.id();
</script>

<Field {id} {label} {note} {hint} {error}>
	{#snippet children(message)}
		<div class="field-box field-box-long" style:--rows={rows}>
			<textarea {...textarea} {...message} {id} {rows} bind:value></textarea>
		</div>
	{/snippet}
</Field>
