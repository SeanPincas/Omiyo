<!-- Adds a category, or changes its name and icon. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '#lib/components/ui/Button.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { toast } from '#lib/components/ui/toast.svelte.ts';
	import { textIn } from '#lib/features/words/newWord.ts';
	import type { Category } from '#lib/types/backend.ts';
	import IconPicker from './IconPicker.svelte';

	interface Props {
		editing: Category | 'new' | undefined;
		action: string;
		onclose: () => void;
		/** The new category is saved, and in the lists of the page */
		onadded?: () => void;
	}

	let { editing, action, onclose, onadded }: Props = $props();

	const category = $derived(typeof editing === 'object' ? editing : undefined);
	let saving = $state(false);
	let problem = $state<string>();

	function close() {
		problem = undefined;
		onclose();
	}
</script>

<Modal open={!!editing} title={category ? 'Edit category' : 'Add a category'} onclose={close}>
	<form
		method="POST"
		{action}
		{@attach enhance(({ formData, cancel }) => {
			problem = textIn(formData, 'name') ? undefined : 'Type a name.';
			if (problem) return cancel();
			saving = true;
			return async ({ result, update }) => {
				saving = false;
				if (result.type === 'success') {
					const isNew = !category;
					toast.show(isNew ? 'Category added' : 'Category changed');
					close();
					await update({ reset: false });
					if (isNew) onadded?.();
				} else {
					problem =
						(result.type === 'failure' && (result.data?.message as string)) ||
						'It was not saved. Please try again.';
				}
			};
		})}
	>
		{#if category}<input type="hidden" name="id" value={category.id} />{/if}
		<TextField
			label="Name"
			name="name"
			value={category?.name ?? ''}
			maxlength={80}
			autocomplete="off"
			error={problem}
		/>
		<IconPicker name="icon" chosen={category?.icon ?? 'tag'} />
		<div class="buttons">
			<Button kind="secondary" onclick={close}>Cancel</Button>
			<Button type="submit" {saving}>{saving ? 'Saving' : 'Save'}</Button>
		</div>
	</form>
</Modal>

<style>
	form {
		display: grid;
		gap: var(--space-5);
	}

	.buttons {
		display: flex;
		justify-content: flex-end;
		gap: var(--space-3);
	}
</style>
