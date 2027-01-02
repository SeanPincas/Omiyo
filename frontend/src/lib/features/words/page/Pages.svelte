<!-- Under the words: which ones these are, the pages, and how many words a page has. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { LeftIcon, RightIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import type { Preferences } from '#lib/types/backend.ts';
	import { queryAddress, type WordQuery } from '../wordQuery.ts';
	import { pageNumbers } from './pageNumbers.ts';

	type Amount = Preferences['words_per_page'];

	interface Props {
		query: WordQuery;
		/** How many words are found, on all pages */
		found: number;
		perPage: Amount;
		onamount: (amount: Amount) => Promise<void>;
	}

	let { query, found, perPage, onamount }: Props = $props();

	const amounts: Amount[] = [10, 25, 30, 50];
	/** The number on the button. It changes at once, and the list follows when they stop pressing. */
	let amount = $derived(perPage);
	const nextAmount = $derived(amounts[(amounts.indexOf(amount) + 1) % amounts.length]);
	let waiting: ReturnType<typeof setTimeout> | undefined;

	function change() {
		amount = nextAmount;
		clearTimeout(waiting);
		waiting = setTimeout(() => void save(), 400);
	}

	async function save() {
		waiting = undefined;
		await onamount(amount);
		// Not saved: the old number comes back
		if (!waiting) amount = perPage;
	}

	const last = $derived(Math.max(1, Math.ceil(found / perPage)));
	const first = $derived((query.page - 1) * perPage + 1);
	const to = (page: number) => resolve('/(app)/words') + queryAddress(query, { page });
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- `to` resolves them -->
{#snippet step(page: number, label: string, icon: typeof LeftIcon)}
	{#if page >= 1 && page <= last}
		<a class="step" href={to(page)} aria-label={label}><Icon {icon} size={22} /></a>
	{:else}
		<span class="step" aria-hidden="true"><Icon {icon} size={22} /></span>
	{/if}
{/snippet}

<div class="foot glass">
	<p>
		{found ? `${first} to ${Math.min(first + perPage - 1, found)} of ${found}` : '0 words'}
	</p>
	<nav aria-label="Pages">
		{@render step(query.page - 1, 'Page before', LeftIcon)}
		{#each pageNumbers(query.page, last) as number, place (place)}
			{#if number === '…'}
				<span class="gap">…</span>
			{:else}
				<a
					href={to(number)}
					aria-label="Page {number}"
					aria-current={number === query.page ? 'page' : undefined}
				>
					{number}
				</a>
			{/if}
		{/each}
		{@render step(query.page + 1, 'Next page', RightIcon)}
	</nav>
	<!-- One button that goes round the amounts -->
	<button
		type="button"
		class="amount"
		aria-label="Words per page: {amount}. Change to {nextAmount}"
		title="Change to {nextAmount}"
		onclick={change}
	>
		<span>Per page</span>
		<b>{amount}</b>
	</button>
</div>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.foot {
		display: grid;
		justify-items: center;
		gap: var(--space-3);
		margin: var(--space-4) calc(-1 * var(--glass-edge, 0px)) 0;
		padding: 6px var(--glass-edge, 14px);
		border-radius: 12px;
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 90%); /* It lies flat, without a shadow */
		color: var(--color-faded-ink);
	}

	nav {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	a,
	button,
	.step,
	.gap {
		display: grid;
		place-items: center;
		min-width: 40px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: inherit;
		font: inherit;
		text-decoration: none;
	}

	.gap {
		min-width: 20px;
	}

	/* The words above the number, in one box */
	.amount {
		align-content: center;
		min-width: 84px;
		padding: 0 10px;
		border: 1px solid var(--color-line);
		font-size: 15px;
		line-height: 1.2;
		white-space: nowrap;
		cursor: pointer;

		b {
			color: var(--color-sun-red);
			font-size: 17px;
			font-weight: 600;
		}

		&:hover {
			border-color: var(--color-sun-red);
		}
	}

	a {
		color: var(--color-ink);

		&[aria-current] {
			background-color: var(--color-sun-red);
			color: var(--color-on-sun-red);
			font-weight: 600;
		}
	}

	span.step {
		opacity: 0.35;
	}

	a:not([aria-current]):hover,
	button:hover {
		color: var(--color-sun-red-dark);
	}

	a:focus-visible,
	button:focus-visible {
		outline: 2px solid var(--color-sun-red);
		outline-offset: 1px;
	}

	@media (min-width: 768px) {
		.foot {
			grid-template-columns: 1fr auto 1fr;
			align-items: center;

			p {
				justify-self: start;
			}
		}

		.amount {
			grid-column: 3;
			justify-self: end;
		}
	}
</style>
