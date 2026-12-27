<!-- One slim row at the end of the public pages. Privacy, Terms and Data sources join it in Phase 4, Step 8. -->
<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import Logo from '#lib/components/ui/Logo.svelte';
	import { socialLinks } from './socialLinks.ts';
</script>

<footer class="background-ink">
	<div class="page-width content">
		<p class="name"><Logo size={32} /></p>
		<p class="copyright">© {new Date().getFullYear()} Omiyo</p>
		<ul>
			{#each socialLinks as link (link.name)}
				<li>
					<!-- These all leave Omiyo -->
					<!-- eslint-disable svelte/no-navigation-without-resolve -->
					<a
						href={link.to}
						aria-label={link.name}
						title={link.name}
						target={link.to.startsWith('http') ? '_blank' : undefined}
						rel="noopener"
					>
						{#if link.icon}
							<Icon icon={link.icon} size={20} />
						{:else}
							<svg viewBox="0 0 24 24" aria-hidden="true"><path d={link.logo} /></svg>
						{/if}
					</a>
					<!-- eslint-enable svelte/no-navigation-without-resolve -->
				</li>
			{/each}
		</ul>
	</div>
</footer>

<style>
	footer {
		padding: var(--space-2) 0;
		font-size: var(--text-small);
		color: var(--color-on-ink-faded);
	}

	.content {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		column-gap: var(--space-3);
	}

	.name {
		display: flex;
		color: var(--color-on-ink);
	}

	/* Phones: a second line under the logo and links */
	.copyright {
		flex-basis: 100%;
		order: 3;
	}

	ul {
		display: flex;
		margin: 0 -12px 0 0;
		padding: 0;
		list-style: none;

		/* A narrow window on a computer: room for the "Back to top" ball in the corner */
		@media (hover: hover) and (min-width: 480px) and (max-width: 1100px) {
			margin-right: 32px;
		}
	}

	a {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: var(--radius);
		color: inherit;
		transition: color 150ms ease;

		&:hover {
			color: var(--color-on-ink);
		}

		&:focus-visible {
			outline: 2px solid var(--color-on-ink);
			outline-offset: -2px;
		}

		/* The smallest phones */
		@media (max-width: 339px) {
			width: 40px;
		}
	}

	svg {
		width: 19px;
		height: 19px;
		fill: currentColor;
	}

	@media (min-width: 640px) {
		.copyright {
			flex-basis: auto;
			order: 0;
		}

		/* Equal sides keep the middle text in the middle */
		.name,
		ul {
			flex: 1;
		}

		ul {
			justify-content: flex-end;
		}
	}
</style>
