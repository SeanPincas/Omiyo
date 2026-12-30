import type { Attachment } from 'svelte/attachments';

/** Where a key moves to in an open list, or undefined when the key does not move. */
export function moveInList(key: string, current: number, count: number): number | undefined {
	if (count === 0) return undefined;
	if (key === 'ArrowDown') return (current + 1) % count;
	if (key === 'ArrowUp') return (current - 1 + count) % count;
	return undefined;
}

/** The same for tiles in columns. Up and down stay in the column, and go around at its ends. */
export function moveInTiles(
	key: string,
	current: number,
	count: number,
	columns: number
): number | undefined {
	if (count === 0) return undefined;
	if (key === 'ArrowRight') return (current + 1) % count;
	if (key === 'ArrowLeft') return (current - 1 + count) % count;
	const column = current % columns;
	if (key === 'ArrowDown') return current + columns < count ? current + columns : column;
	if (key === 'ArrowUp') {
		if (current >= columns) return current - columns;
		return column + columns * Math.floor((count - 1 - column) / columns);
	}
	return undefined;
}

/** Pressing a letter jumps to the next choice that starts with it. */
export function jumpToLetter(key: string, current: number, texts: string[]): number | undefined {
	if (key.length !== 1 || key === ' ') return undefined;
	const letter = key.toLowerCase();
	for (let step = 1; step <= texts.length; step += 1) {
		const index = (current + step) % texts.length;
		if (texts[index].toLowerCase().startsWith(letter)) return index;
	}
	return undefined;
}

/** Keeps the active row of a long list in sight. */
export function keepInSight(active: boolean): Attachment<HTMLElement> {
	return (row) => {
		if (active) row.scrollIntoView({ block: 'nearest' });
	};
}

/** True while a Japanese keyboard is still choosing characters. Its keys are not ours. */
export function isComposing(event: KeyboardEvent): boolean {
	// Safari ends the choice before it reports Enter, and marks that key as 229.
	return event.isComposing || event.keyCode === 229;
}
