/** True for a click that opens a link in a new tab or window, which should be left alone. */
export const opensNewTab = (event: MouseEvent) =>
	event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey;
