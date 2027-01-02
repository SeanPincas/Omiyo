<!-- What a screen reader says about the last turn. Nobody sees it. -->
<script lang="ts">
	let { text }: { text: string } = $props();
</script>

<p role="status">{text}</p>

<style>
	p {
		position: absolute;
		overflow: hidden;
		width: 1px;
		height: 1px;
		clip-path: inset(50%);
	}
</style>
