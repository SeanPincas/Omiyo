<!--
	The name and a few words beside the sign-in scroll, painted on the open sky, or with `low` on its
	reflection at the bottom of the lake. Small windows have no room beside the scroll.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** This part of the painting is in view */
		current: boolean;
		low?: boolean;
		subtitle: string;
		children: Snippet;
	}

	let { current, low = false, subtitle, children }: Props = $props();
</script>

<div class={['words', { low }]} aria-hidden={!current}>
	<p class="name">Omiyo</p>
	<p class="subtitle">{subtitle}</p>
	<p class="text">{@render children()}</p>
</div>

<style>
	.words {
		display: none;
	}

	/* Between the scroll, which is as wide as in SignInCard.svelte, and the sun */
	@media (min-width: 1024px) {
		.words {
			--page-start: max(var(--page-edge), (100vw - var(--width-page)) / 2);

			position: absolute;
			top: 9svh;
			left: calc(var(--page-start) + clamp(460px, 32vw, 580px) + clamp(36px, 4.6vw, 88px));
			right: calc(100% - var(--sun-center) + var(--sun) / 2 + 20px);
			display: block;

			&.low {
				top: auto;
				bottom: 9svh;
			}
		}
	}

	.name {
		font-size: clamp(56px, min(6.4vw, 12svh), 124px);
		font-weight: 500;
		line-height: 1;
		letter-spacing: -0.03em;
	}

	.subtitle {
		margin-top: clamp(8px, 1.8svh, 20px);
		font-size: clamp(19px, min(1.7vw, 3.3svh), 32px);
		line-height: 1.3;
	}

	.text {
		margin-top: clamp(4px, 1svh, 12px);
		color: var(--color-soft-ink);
		line-height: 1.5;
	}
</style>
