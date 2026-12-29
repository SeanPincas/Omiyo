<!-- Pick one of several. Use "tiles" for a Japanese character, "words" for whole
	Japanese words, "circle" for the rest. -->
<script lang="ts">
	import Japanese from './Japanese.svelte';

	interface Choice {
		value: string;
		text: string;
		/** Set to "ja" for Japanese text. */
		lang?: 'ja';
		/** The English sound of a Japanese word, written under it. */
		sound?: string;
		/** Read aloud in place of the text, such as "dog" for 犬. */
		meaning?: string;
		/** The person's own choice. It may change while they type, and appears with a small motion. */
		own?: boolean;
	}

	interface Props {
		legend: string;
		choices: Choice[];
		value?: string;
		look?: 'circle' | 'tiles' | 'words';
		disabled?: boolean;
	}

	let { legend, choices, value = $bindable(), look = 'circle', disabled = false }: Props = $props();

	const name = $props.id();
</script>

<fieldset
	class={[
		'choices',
		look === 'circle' ? 'choices-circle' : 'choices-tiles',
		look === 'words' && 'choices-words'
	]}
	{disabled}
>
	<legend>{legend}</legend>
	<div class="choices-list">
		{#each choices as choice (choice.own ? 'own' : choice.value)}
			<label class={['choice', choice.own && 'choice-own']}>
				<input
					type="radio"
					{name}
					value={choice.value}
					bind:group={value}
					aria-label={choice.meaning}
				/>
				<span>
					{#if choice.lang}<Japanese text={choice.text} />{:else}{choice.text}{/if}
					{#if choice.sound}<small lang="ja-Latn">{choice.sound}</small>{/if}
				</span>
			</label>
		{/each}
	</div>
</fieldset>
