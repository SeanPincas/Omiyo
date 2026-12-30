<!-- Who is signed in: their picture and name, or only the picture. It opens their journal. -->
<script lang="ts">
	import { useClerkContext } from 'svelte-clerk/client';
	import { resolve } from '$app/paths';
	import { AccountIcon } from '#lib/components/ui/appIcons.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { nameOf } from './nameOf.ts';

	let { pictureOnly = false }: { pictureOnly?: boolean } = $props();

	const clerk = useClerkContext();
	const user = $derived(clerk.user);
	const name = $derived(user ? nameOf(user) : 'Your journal');
</script>

<a
	class="profile"
	href={resolve('/(app)/home')}
	title="Open your journal"
	aria-label={pictureOnly ? `${name}, open your journal` : undefined}
>
	<span class="picture">
		{#if user?.imageUrl}
			<img src={user.imageUrl} alt="" referrerpolicy="no-referrer" />
		{:else}
			<Icon icon={AccountIcon} size={18} />
		{/if}
	</span>
	{#if !pictureOnly}<span class="name">{name}</span>{/if}
</a>

<style>
	.profile {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-width: 44px;
		min-height: 44px;
		color: inherit;
		font-weight: 500;
		text-decoration: none;

		&:hover {
			color: var(--color-sun-red-dark);
		}

		&:focus-visible {
			outline: 2px solid var(--color-sun-red);
			outline-offset: 3px;
		}
	}

	/* A red ring, like the sun in the logo */
	.picture {
		flex: none;
		display: grid;
		place-items: center;
		width: 36px;
		height: 36px;
		overflow: hidden;
		border: 2px solid var(--color-sun-red);
		border-radius: 50%;
		background-color: var(--color-selected);
	}

	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* A long name must not push the menu away */
	.name {
		display: -webkit-box;
		max-width: 11em;
		overflow: hidden;
		line-height: 1.22;
		overflow-wrap: anywhere;
		/* It goes on in a second and third row */
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
	}
</style>
