<!-- The sound box and the kanji box. What they do is in wordWriting.svelte.ts. -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';
	import { OpenIcon } from '#lib/components/ui/appIcons.ts';
	import Field from '#lib/components/ui/Field.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { isComposing, keepInSight, moveInList } from '#lib/components/ui/listKeys.ts';
	import SquaresBox from '#lib/components/ui/SquaresBox.svelte';
	import { kanaLabels, kanjiLabels, type SoundChoice } from '#lib/japanese/practiceSquares.ts';
	import type { WordWriting } from './wordWriting.svelte.ts';

	interface Props {
		word: WordWriting;
		/** What the user wants to see under the squares. */
		sounds?: SoundChoice;
		soundError?: string;
		kanjiError?: string;
	}

	let { word, sounds = 'both', soundError, kanjiError }: Props = $props();

	const id = $props.id();
	const hints = {
		'none yet': 'Type how it sounds, like hashi or はし.',
		found: undefined,
		'not found': 'We do not know this word yet. You can still save it.',
		failed: 'The kanji list is not available right now. You can still type the kanji.'
	};
	const hint = $derived(
		word.looking || (word.kana && word.result === 'none yet') ? undefined : hints[word.result]
	);

	function type(event: Event & { currentTarget: HTMLInputElement }) {
		const input = event.currentTarget;
		if (event instanceof InputEvent && event.isComposing) {
			word.keepKana(input.value);
			return;
		}
		const { text, cursor } = word.typeKana(input.value, input.selectionStart ?? undefined);
		if (input.value !== text) {
			input.value = text;
			input.setSelectionRange(cursor, cursor);
		}
	}

	function press(event: KeyboardEvent) {
		if (isComposing(event)) return;

		const next = moveInList(event.key, word.active, word.suggestions.length);
		if (next !== undefined) {
			if (word.open) word.active = next;
			else word.show();
		} else if (event.key === 'Enter' && word.open) {
			word.pick(word.suggestions[word.active]);
		} else if (event.key === 'Escape' && word.open) {
			event.stopPropagation(); // Closes the list, not the dialog around it
			word.open = false;
		} else if (event.key !== 'Enter' || !word.looking) {
			return;
		}
		event.preventDefault();
	}
</script>

{#snippet openButton()}
	<button
		type="button"
		class="open-list"
		tabindex="-1"
		aria-label="Show the kanji list"
		aria-expanded={word.open}
		onpointerdown={(event) => event.preventDefault()}
		onclick={() => (word.open ? (word.open = false) : word.show())}
	>
		<span class="open-arrow"><Icon icon={OpenIcon} /></span>
	</button>
{/snippet}

<Field id="{id}-sound" label="How it sounds" {hint} error={soundError}>
	{#snippet children(message)}
		<div class="sound">
			<SquaresBox
				text={word.kana}
				labels={kanaLabels(word.kana, sounds)}
				end={word.suggestions.length ? openButton : undefined}
			>
				<input
					{...message}
					id="{id}-sound"
					type="text"
					class="kana"
					lang="ja"
					autocomplete="off"
					autocapitalize="none"
					spellcheck="false"
					maxlength="100"
					role="combobox"
					aria-autocomplete="list"
					aria-expanded={word.open}
					aria-controls="{id}-list"
					aria-activedescendant={word.open ? `${id}-${word.active}` : undefined}
					value={word.kana}
					oninput={type}
					oncompositionend={type}
					onkeydown={press}
					onblur={() => word.finish()}
				/>
			</SquaresBox>

			{#if word.open}
				<ul class="menu" id="{id}-list" role="listbox" aria-label="Words with this sound">
					{#each word.suggestions as suggestion, index (index)}
						<!-- The keyboard is handled by the text box, which keeps the focus. -->
						<!-- svelte-ignore a11y_click_events_have_key_events -->
						<li
							id="{id}-{index}"
							class={['menu-option', index === word.active && 'active']}
							role="option"
							aria-selected={index === word.active}
							onpointerdown={(event) => event.preventDefault()}
							onpointermove={() => (word.active = index)}
							onclick={() => word.pick(suggestion)}
							{@attach keepInSight(index === word.active)}
						>
							{#if suggestion === 'no kanji'}
								<span class="no-kanji">No kanji, only the sound</span>
							{:else}
								<span class="squares" lang="ja">
									{#each suggestion.written as character, place (place)}<span>
											<Japanese text={character} partOf={suggestion.written} />
										</span>{/each}
								</span>
								<span class="meaning">{suggestion.meaning}</span>
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{/snippet}
</Field>

<Field id="{id}-kanji" label="Kanji" note="if it has one" error={kanjiError}>
	{#snippet children(message)}
		<SquaresBox text={word.kanji} labels={kanjiLabels(word.readings, sounds)}>
			<input
				{...message}
				id="{id}-kanji"
				type="text"
				lang="ja"
				autocomplete="off"
				spellcheck="false"
				maxlength="100"
				value={word.kanji}
				oninput={(event) => word.typeKanji(event.currentTarget.value)}
			/>
		</SquaresBox>
	{/snippet}
</Field>

<style>
	.sound {
		position: relative;
	}

	.menu-option {
		min-height: 56px;
		font-weight: 400;
	}

	.no-kanji {
		padding-left: 14px;
	}

	.meaning {
		overflow-wrap: anywhere;
	}
</style>
