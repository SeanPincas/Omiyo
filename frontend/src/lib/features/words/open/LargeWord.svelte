<!-- The word alone, as large as its place allows, with a thin red line around it -->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';

	let { written }: { written: string } = $props();
</script>

<div class="washi-part">
	<p style:--letters={Math.max(1, written.length)}><Japanese text={written} /></p>
</div>

<style>
	div {
		position: relative;
		container-type: size;
		display: grid;
		place-items: center;

		&::after {
			content: '';
			position: absolute;
			inset: 12px;
			border: 1px solid var(--color-practice-line);
			border-radius: 3px;
			pointer-events: none;
		}
	}

	p {
		color: var(--color-ink);
		font-size: clamp(24px, min(76cqi / var(--letters), 66cqb), 270px);
		font-weight: 300;
		line-height: 1.1;
		white-space: nowrap;
	}

	/* Only the word: a frame would be one line too many */
	@media (max-width: 767px) {
		div {
			container-type: inline-size;
		}

		div::after {
			display: none;
		}

		p {
			font-size: clamp(24px, 84cqi / var(--letters), 132px);
		}
	}
</style>
