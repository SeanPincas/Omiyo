<!-- The Omiyo logo: 覚 (remember) on the red sun, beside the name. The dot of the i is a sun too. -->
<script lang="ts">
	import symbol from '#lib/assets/logo/omiyo-symbol.svg';

	let { size = 40 }: { size?: number } = $props();
</script>

<span class="logo" style:--size="{size}px">
	<img src={symbol} alt="" /><span>Om<span class="i">i</span>yo</span>
</span>

<style>
	/* Links around the logo keep its own colors */
	:global(.logo-link) {
		display: inline-flex;
		color: inherit;
		text-decoration: none;
	}

	.logo {
		display: inline-flex;
		align-items: center;
		gap: calc(0.24 * var(--size));
		font-size: calc(0.6 * var(--size));
		font-weight: 600;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}

	/* The top of the letter is painted red, down to just under its dot */
	.i {
		background: linear-gradient(var(--color-sun-red) 40.5%, currentColor 40.5%);
		background-clip: text;
		-webkit-text-fill-color: transparent;
	}

	img {
		width: var(--size);
		height: var(--size);
	}
</style>
