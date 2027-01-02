<!-- What a game or practice that is not made yet shows -->
<script lang="ts">
	import { CloseIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import valley from '#lib/features/landing/artwork/valley.webp';
	import type { Practice } from './games.ts';
	import LidDrawing from './LidDrawing.svelte';

	let { practice, onclose }: { practice: Practice; onclose: () => void } = $props();
</script>

<div class="soon">
	<img src={valley} alt="" />
	<div class="lid"><LidDrawing drawing={practice.drawing} /></div>
	<h2>{practice.name} is still being made.</h2>
	<p>{practice.rule} Soon you can do it here.</p>
	<button type="button" aria-label="Close" onclick={onclose}>
		<Icon icon={CloseIcon} size={26} />
	</button>
</div>

<style>
	.soon {
		position: relative;
		isolation: isolate;
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 6px;
		height: 100%;
		padding: 16px 16px 40px;
		text-align: center;
	}

	img {
		position: absolute;
		z-index: -1;
		inset: auto 0 0;
		width: 100%;
		height: 38%;
		object-fit: fill;
		opacity: 0.4;
		mask-image: linear-gradient(transparent, #000 60%);
	}

	.lid {
		width: min(400px, 100%);
		margin-bottom: 16px;
		padding: 14px 24px;
		border-radius: 18px;
		background-color: var(--color-lacquer);

		:global(svg) {
			display: block;
			width: 100%;
			max-height: 34cqh;
		}
	}

	h2 {
		font-size: 24px;
		font-weight: 400;
	}

	button {
		position: absolute;
		top: 8px;
		right: 12px;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		padding: 0;
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: inherit;
		cursor: pointer;

		&:hover {
			color: var(--color-sun-red-dark);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
		}
	}
</style>
