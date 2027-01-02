<!--
	Picking one from a list that opens under the field, or in a window in the middle on phones and
	tablets. Choices with an icon are tiles, always in the middle. For a
	few short choices, use Choices instead. With `onadd` there is a red plus at the end of the field, to
	make a choice that is not in the list yet.
-->
<script lang="ts">
	import { AddIcon, CloseIcon, OpenIcon, SaveIcon, type AppIcon } from './appIcons.ts';
	import Field from './Field.svelte';
	import Icon from './Icon.svelte';
	import { jumpToLetter, keepInSight, moveInList, moveInTiles } from './listKeys.ts';
	import { placeList } from './placeList.ts';
	import { quietScrollbar } from './scrollingList.ts';

	/** The same number as in .menu-tiles */
	const COLUMNS = 4;

	interface Props {
		label: string;
		/** `tileText` is the text with soft hyphens, where a narrow tile may break it. */
		/** An icon stands before the text, in the list and in the field. `count` stands in the corner of a tile. */
		choices: {
			value: string;
			text: string;
			icon?: AppIcon;
			tileText?: string;
			count?: number;
		}[];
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
		/** Fills the icon's place until something is picked */
		waitingIcon?: AppIcon;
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
		addLabel = 'Add',
		waitingIcon
	}: Props = $props();

	const id = $props.id();
	const chosen = $derived(choices.findIndex((choice) => choice.value === value));
	/** Choices with icons stand beside each other as tiles, so more of them are in sight. */
	const tiles = $derived(choices.some((choice) => choice.icon));
	const fieldIcon = $derived(choices[chosen]?.icon ?? waitingIcon);

	let open = $state(false);
	let active = $state(0);

	/** In letters. A word that may be broken needs room for its hyphen. */
	const longestWord = (text: string) =>
		Math.max(...text.split(/\s+|(?<=\u00AD)/).map((word) => word.length));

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
				(tiles
					? moveInTiles(event.key, active, choices.length, COLUMNS)
					: moveInList(event.key, active, choices.length)) ??
				jumpToLetter(event.key, active, texts);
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
				{#if fieldIcon}
					<span class={['dropdown-icon', chosen < 0 && 'waiting']}><Icon icon={fieldIcon} /></span>
				{/if}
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
				<!-- In the middle, a tap beside the list closes it, and never reaches what is behind it -->
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
				<div
					class="menu-sheet"
					{@attach placeList}
					onpointerdown={(event) => event.preventDefault()}
					onclick={(event) => event.target === event.currentTarget && (open = false)}
				>
					<div class="menu-panel">
						<div class="menu-top">
							<p aria-hidden="true">{label}</p>
							<!-- The keys stay with the field, where Escape closes the list -->
							<button
								type="button"
								tabindex="-1"
								aria-label="Close the list"
								onclick={() => (open = false)}
							>
								<Icon icon={CloseIcon} size={24} />
							</button>
						</div>
						<ul
							class={['menu', tiles && 'menu-tiles scrolls']}
							{@attach quietScrollbar}
							id="{id}-list"
							role="listbox"
							aria-label={label}
						>
							{#each choices as choice, index (choice.value)}
								{@const text = choice.tileText ?? choice.text}
								<!-- The keyboard is handled by the button, which keeps the focus. -->
								<!-- svelte-ignore a11y_click_events_have_key_events -->
								<li
									id="{id}-{index}"
									class={['menu-option', { active: index === active, empty: choice.count === 0 }]}
									role="option"
									aria-label={choice.count === undefined
										? choice.text
										: `${choice.text}, ${choice.count}`}
									aria-selected={index === chosen}
									onpointermove={() => (active = index)}
									onclick={() => pick(index)}
									{@attach keepInSight(index === active)}
								>
									{#if choice.icon}<Icon icon={choice.icon} size={20} />{/if}
									<span class="menu-text" style:--longest={longestWord(text)}>{text}</span>
									{#if choice.count !== undefined}<span class="menu-count">
											{choice.count}
										</span>{/if}
									{#if index === chosen}
										<span class="menu-check"><Icon icon={SaveIcon} size={tiles ? 15 : 18} /></span>
									{/if}
								</li>
							{/each}
						</ul>
					</div>
				</div>
			{/if}
		</div>
	{/snippet}
</Field>
