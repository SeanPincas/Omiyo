<!-- An example in two halves on one paper: the Japanese sentence, and what it says in English. -->
<script lang="ts">
	import { exampleSound } from './exampleSound.ts';

	interface Props {
		japanese: string;
		english: string;
		/** Written forms and their kana, to show how the sentence sounds. */
		knownWords: { written: string; kana: string }[];
	}

	let { japanese = $bindable(), english = $bindable(), knownWords }: Props = $props();

	const id = $props.id();
	const sound = $derived(exampleSound(japanese, knownWords));
</script>

<div class="field-box field-box-pair">
	<div>
		<label for="{id}-japanese">Japanese</label>
		<textarea
			id="{id}-japanese"
			name="example"
			lang="ja"
			rows="1"
			maxlength="500"
			bind:value={japanese}></textarea>
		{#if sound}
			<p class="sound" aria-live="polite">
				<span lang="ja">{sound.kana}</span>
				{sound.romaji}
			</p>
		{/if}
	</div>
	<div>
		<label for="{id}-english">English</label>
		<textarea id="{id}-english" name="exampleMeaning" rows="1" maxlength="500" bind:value={english}
		></textarea>
	</div>
</div>

<style>
	.sound {
		color: var(--color-sun-red);
		font-size: var(--text-small);
		line-height: 1.35;

		span {
			display: block;
		}
	}
</style>
