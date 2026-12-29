<!--
	Picking one from a list that opens under the field, or in the middle of the screen on a phone. For a
	few short choices, use Choices instead. With `onadd` there is a red plus at the end of the field, to
	make a choice that is not in the list yet.
-->
<script lang="ts">
	import { AddIcon, OpenIcon } from './appIcons.ts';
	import Field from './Field.svelte';
	import Icon from './Icon.svelte';
	import { jumpToLetter, keepInSight, moveInList } from './listKeys.ts';
	import { placeList } from './placeList.ts';

	interface Props {
		label: string;
		choices: { value: string; text: string }[];
		value?: string;
		/** Shown until something is picked. */
		placeholder?: string;
		/** Sends the value with a form. */
		name?: string;
		note?: string;
		hint?: string;
		error?: string;
		disabled?: boolean;
		onadd?: () => void;
		/** What the plus does, for screen readers */
		addLabel?: string;
	}

	let {
		label,
		choices,
		value = $bindable(),
		placeholder = 'Choose one',
		name,
		note,
		hint,
		error,
		disabled = false,
		onadd,
		addLabel = 'Add'
	}: Props = $props();

	const id = $props.id();
	const chosen = $derived(choices.findIndex((choice) => choice.value === value));

	let open = $state(false);
	let active = $state(0);

	function show() {
		active = Math.max(chosen, 0);
		open = true;
	}

	function pick(index: number) {
		value = choices[index]?.value;
		open = false;
	}

	function press(event: KeyboardEvent) {
		if (event.ctrlKey || event.metaKey || event.altKey) return;

		if (!open) {
			if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) return;
			show();
		} else if (event.key === 'Enter' || event.key === ' ') {
			pick(active);
		} else if (event.key === 'Escape') {
			event.stopPropagation(); // Closes the list, not the dialog around it
			open = false;
		} else {
			const texts = choices.map((choice) => choice.text);
			const next =
				moveInList(event.key, active, choices.length) ?? jumpToLetter(event.key, active, texts);
			if (next === undefined) return;
			active = next;
		}
		event.preventDefault();
	}
</script>

<Field {id} {label} {note} {hint} {error}>
	{#snippet children(message)}
		<div class="field-box">
			<button
				{...message}
				{id}
				type="button"
				class="dropdown-button"
				role="combobox"
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-controls="{id}-list"
				aria-activedescendant={open ? `${id}-${active}` : undefined}
				{disabled}
				onclick={() => (open ? (open = false) : show())}
				onkeydown={press}
				onblur={() => (open = false)}
			>
				<span class="dropdown-text">{choices[chosen]?.text ?? placeholder}</span>
				<span class="open-arrow"><Icon icon={OpenIcon} /></span>
			</button>
			{#if onadd}
				<button
					type="button"
					class="field-add"
					aria-label={addLabel}
					title={addLabel}
					{disabled}
					onclick={onadd}
				>
					<Icon icon={AddIcon} size={22} />
				</button>
			{/if}
			{#if name}<input type="hidden" {name} {value} />{/if}
			{#if open}
				<!-- On phones a tap beside the list closes it, and never reaches what is behind it -->
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
				<div
					class="menu-sheet"
					{@attach placeList}
					onpointerdown={(event) => event.preventDefault()}
					onclick={(event) => event.target === event.currentTarget && (open = false)}
				>
					<ul class="menu" id="{id}-list" role="listbox" aria-label={label}>
						{#each choices as choice, index (choice.value)}
							<!-- The keyboard is handled by the button, which keeps the focus. -->
							<!-- svelte-ignore a11y_click_events_have_key_events -->
							<li
								id="{id}-{index}"
								class={['menu-option', index === active && 'active']}
								role="option"
								aria-selected={index === chosen}
								onpointermove={() => (active = index)}
								onclick={() => pick(index)}
								{@attach keepInSight(index === active)}
							>
								<span class="menu-mark"></span>{choice.text}
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>
	{/snippet}
</Field>
