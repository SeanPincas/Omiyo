<!--
	The paper for Japanese writing: one character in each square, with its sound under it. A long
	word scrolls sideways and takes its squares and sounds along.
	Put it inside Field. The text box is passed in, because each one behaves differently.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		labelsFit,
		scrollToCursor,
		SQUARE,
		squaresBehind,
		type SoundLabel
	} from '#lib/japanese/practiceSquares.ts';

	interface Props {
		text: string;
		labels: SoundLabel[];
		children: Snippet;
		/** A button at the right end, inside the paper. */
		end?: Snippet;
	}

	let { text, labels, children, end }: Props = $props();

	let scroller: HTMLDivElement;
	let scrolled = $state(0);
	let hidden = $state({ left: false, right: false });

	function readPlace() {
		scrolled = scroller.scrollLeft;
		const most = scroller.scrollWidth - scroller.clientWidth;
		hidden = { left: scrolled > 1, right: scrolled < most - 1 };
	}

	/** Typing and the arrow keys move the text cursor, and the paper follows it */
	async function followCursor(event: Event) {
		const input = event.target;
		if (!(input instanceof HTMLInputElement)) return;
		// The arrow keys move the cursor after this
		await new Promise(requestAnimationFrame);
		const { value, selectionStart, selectionEnd, selectionDirection } = input;
		const cursor = selectionDirection === 'backward' ? selectionStart : selectionEnd;
		scroller.scrollLeft = scrollToCursor(
			value.slice(0, cursor ?? value.length),
			scroller.scrollLeft,
			scroller.clientWidth
		);
		readPlace();
	}

	/** Follows the keyboard. A mouse wheel only turns up and down, so it moves a long word sideways. */
	const followPaper = (element: HTMLDivElement) => {
		const follow = (event: Event) => void followCursor(event);
		const turn = (event: WheelEvent) => {
			if (!element.contains(document.activeElement) || event.deltaX || event.shiftKey) return;
			const before = element.scrollLeft;
			element.scrollLeft += event.deltaY;
			if (element.scrollLeft !== before) event.preventDefault();
		};
		element.addEventListener('input', follow);
		element.addEventListener('keydown', follow);
		element.addEventListener('wheel', turn, { passive: false });
		return () => {
			element.removeEventListener('input', follow);
			element.removeEventListener('keydown', follow);
			element.removeEventListener('wheel', turn);
		};
	};

	// A new word can be shorter or longer than the last one
	$effect(() => {
		void text;
		readPlace();
	});
</script>

<svelte:window onresize={readPlace} />

<div class="field-box field-box-squares" style:--square="{SQUARE}px">
	<div
		class={['squares-scroller', { 'more-left': hidden.left, 'more-right': hidden.right }]}
		bind:this={scroller}
		{@attach followPaper}
		onscroll={readPlace}
	>
		<div class="squares-paper">
			{#each squaresBehind(text) as share, index (index)}
				<span class="square-behind" style:--share={share}></span>
			{/each}
			<span class="square-behind rest"></span>
			{@render children()}
		</div>
	</div>
	{@render end?.()}
</div>

{#if labelsFit(labels)}
	<div class="sounds">
		<div style:translate="{-scrolled}px">
			{#each labels as label, index (index)}
				<span style:width="{label.squares * SQUARE}px">
					{#if label.kana}<span class="kana" lang="ja">{label.kana}</span>{/if}
					{#if label.romaji}<span>{label.romaji}</span>{/if}
				</span>
			{/each}
		</div>
	</div>
{:else}
	<div class="sounds sounds-line">
		<span class="kana" lang="ja">{labels.map((label) => label.kana).join('')}</span>
		<span>{labels.map((label) => label.romaji).join('')}</span>
	</div>
{/if}
