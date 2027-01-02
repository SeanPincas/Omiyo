<!-- In the middle of a game, so a tap by mistake does not end it -->
<script lang="ts">
	import Button from '#lib/components/ui/Button.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';

	let { open, onkeep, onstop }: { open: boolean; onkeep: () => void; onstop: () => void } =
		$props();
</script>

<Modal {open} title="Stop this game?" onclose={onkeep}>
	<p>It is not counted in your stats.</p>
	<div>
		<Button kind="secondary" onclick={onstop}>Stop</Button>
		<Button onclick={onkeep}>Keep playing</Button>
	</div>
</Modal>

<style>
	div {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		gap: var(--space-3);
		margin-top: var(--space-5);
	}
</style>
