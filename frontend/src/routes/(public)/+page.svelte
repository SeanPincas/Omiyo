<!-- The landing page. Design A, "The valley": context/LANDING_PAGE_DESIGN_HANDOFF.md -->
<script lang="ts">
	import { page } from '$app/state';
	import PageEnd from '#lib/components/layout/PageEnd.svelte';
	import SiteFooter from '#lib/components/layout/SiteFooter.svelte';
	import SiteHeader from '#lib/components/layout/SiteHeader.svelte';
	import SignInPopup from '#lib/features/auth/SignInPopup.svelte';
	import CategoryList from '#lib/features/landing/CategoryList.svelte';
	import FinalSignUp from '#lib/features/landing/FinalSignUp.svelte';
	import GentleReview from '#lib/features/landing/GentleReview.svelte';
	import Hero from '#lib/features/landing/Hero.svelte';
	import HowItWorks from '#lib/features/landing/HowItWorks.svelte';
	import Lake from '#lib/features/landing/Lake.svelte';
	import WordExample from '#lib/features/landing/WordExample.svelte';
	import WritingSystems from '#lib/features/landing/WritingSystems.svelte';
	const title = 'Omiyo | Remember the Japanese you learn';
	const description =
		'A calm vocabulary journal for the Japanese words, readings and kanji you discover along the way.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="{page.url.origin}/share.jpg" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<div class="landing scenery">
	<SiteHeader />
	<main>
		<Hero />
		<Lake />
		<div class="sections">
			<WordExample />
			<HowItWorks />
			<CategoryList />
			<GentleReview />
			<WritingSystems />
			<FinalSignUp />
		</div>
	</main>
	<SiteFooter />
	<PageEnd />
	<SignInPopup />
</div>

<style>
	/* The sizes of the painting are in styles/scenery.scss */
	.landing {
		overflow-x: clip;

		@media (min-width: 1024px) {
			--text-title: clamp(46px, min(5.4vw, 9.4svh), 68px);
			/* Keeps the words close together, with the painting around them */
			--width-page: clamp(1040px, 64vw, 1360px);
		}

		/* The title grows with big screens. */
		@media (min-width: 1500px) {
			--text-title: clamp(56px, min(4.5vw, 10svh), 94px);
		}
	}

	/* Below the lake, every section fills the window under the fixed header, on any screen.
	   They stop growing at 920px, so a huge monitor shows two and not one stretched section.
	   A section with little to show sets `--section-height: auto` and stays short.
	   One with more to show, such as on a phone, grows taller. Text and space follow the
	   window's height as well as its width, because laptops often have less than 700px. */
	.sections {
		--section-space: var(--space-9);

		> :global(section) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			align-content: var(--section-place, center);
			min-height: var(--section-height, min(100svh - var(--header), 920px));
		}

		@media (min-width: 1024px) {
			--section-space: clamp(28px, 5.5svh, 96px);
			--text-section: clamp(30px, min(2.6vw, 4.9svh), 46px);
			--text-heading: clamp(24px, min(2vw, 3.7svh), 34px);
			--text-subheading: clamp(20px, min(1.5vw, 2.9svh), 24px);
			--text-lead: clamp(17px, min(1.25vw, 2.4svh), 20px);
			--text-body: clamp(16px, min(1.1vw, 2.1svh), 17px);
			--text-japanese: clamp(17px, min(1.25vw, 2.4svh), 19px);
			--text-japanese-word: clamp(20px, min(1.5vw, 2.9svh), 24px);

			font-size: var(--text-body);
		}
	}

	/* Leaves room for the fixed header when a link jumps to a section */
	.landing :global(section[id]) {
		scroll-margin-top: var(--header);
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(html) {
			scroll-behavior: smooth;
		}
	}
</style>
