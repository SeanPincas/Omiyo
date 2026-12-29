<!-- For a phone, where ten columns would be too small: pick か, then か き く け こ stand there large. -->
<script lang="ts">
	import { EraseIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import Key from './Key.svelte';
	import { kanaColumns } from './keys.ts';
	import LastRow from './LastRow.svelte';
	import type { ScreenKeyboard } from './screenKeyboard.svelte.ts';

	let { keyboard }: { keyboard: ScreenKeyboard } = $props();

	let chosen = $state(0);
	const columns = $derived(kanaColumns(keyboard.layout));
</script>

<div class="heads" role="group" aria-label="Rows of kana">
	{#each columns as [head], place (place)}
		<Key pressed={place === chosen} onpress={() => (chosen = place)}>
			<span lang="ja">{head}</span>
		</Key>
	{/each}
</div>
<div class="row">
	{#each columns[chosen].filter((kana) => kana !== ' ') as kana (kana)}
		<Key large {kana} onpress={() => keyboard.type(kana)} />
	{/each}
</div>
<LastRow {keyboard}>
	<Key look="side" label="Two dots, か to が" onpress={() => keyboard.mark('voiced')}>゛</Key>
	<Key look="side" label="Circle, は to ぱ" onpress={() => keyboard.mark('half voiced')}>゜</Key>
	<Key look="side" label="Small, つ to っ" onpress={() => keyboard.mark('small')}>小</Key>
	<Key look="side" label="Long sound" onpress={() => keyboard.type('ー')}>ー</Key>
	<Key look="side" label="Backspace" repeats onpress={keyboard.erase}>
		<Icon icon={EraseIcon} size={22} />
	</Key>
</LastRow>

<style>
	.heads,
	.row {
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		grid-auto-flow: column;
		gap: 3px;
	}

	.row {
		margin-top: 3px;
	}
</style>
