/** Lets the wheel of a mouse slide a row sideways. At its ends the wheel moves the page again. */
export function slideSideways(row: HTMLElement) {
	function slide(event: WheelEvent) {
		if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
		const before = row.scrollLeft;
		row.scrollLeft += event.deltaY;
		if (row.scrollLeft !== before) event.preventDefault();
	}

	row.addEventListener('wheel', slide, { passive: false });
	return () => row.removeEventListener('wheel', slide);
}
