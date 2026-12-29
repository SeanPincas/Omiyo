<!--
	What is behind the end of the page. Some browsers let you pull the page up past its end. Then the
	blank white sheet that everything is painted on shows, with a last word in ink on it. The footer
	covers the word until then. Put it after the footer.
-->
<script lang="ts">
	import Japanese from '#lib/components/ui/Japanese.svelte';

	let atTheEnd = $state(false);

	/** Only there at the end, so it never shows between the sections above */
	function watch(end: HTMLElement) {
		const view = new IntersectionObserver(
			(changes) => (atTheEnd = !!changes.at(-1)?.isIntersecting),
			{ rootMargin: '0px 0px 2px' }
		);
		view.observe(end);
		return () => view.disconnect();
	}
</script>

<div class="end" {@attach watch}></div>
{#if atTheEnd}
	<p class="behind" aria-hidden="true"><Japanese text="終わり" /> owari <span>— the end</span></p>
{/if}

<style>
	.end {
		height: 1px;
		margin-top: -1px;
	}

	/* Low on the sheet, because it comes into view from below. Lower than the footer is high. */
	.behind {
		position: fixed;
		z-index: -1;
		inset: auto 0 14px;
		width: fit-content;
		margin: 0 auto;
		font-size: 19px;
		line-height: 1.5;
	}

	span {
		color: var(--color-faded-ink);
	}
</style>
