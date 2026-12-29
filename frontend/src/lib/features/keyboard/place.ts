// Where the keyboard stands on the screen.

export interface Box {
	x: number;
	y: number;
	width: number;
	height: number;
}

interface Size {
	width: number;
	height: number;
}

const EDGE = 8;
/** Room for the sounds under a Japanese field */
const UNDER_FIELD = 38;
const OVER_FIELD = 14;

/** Never outside the window. */
export function inside(place: { x: number; y: number }, size: Size, window: Size) {
	const keep = (at: number, length: number, room: number) =>
		Math.max(EDGE, Math.min(at, room - length - EDGE));
	return {
		x: keep(place.x, size.width, window.width),
		y: keep(place.y, size.height, window.height)
	};
}

/**
 * In the middle of the window. When it would cover the field that is typed in, it stands right under
 * that field, or above it. `covers` says that there was no room for either.
 */
export function middle(size: Size, window: Size, field?: Box) {
	const x = (window.width - size.width) / 2;
	const y = (window.height - size.height) / 2;
	const free =
		!field ||
		field.y + field.height + UNDER_FIELD <= y ||
		field.y - OVER_FIELD >= y + size.height ||
		field.x + field.width <= x ||
		field.x >= x + size.width;
	if (free) return { ...inside({ x, y }, size, window), covers: false };

	const under = field.y + field.height + UNDER_FIELD;
	if (under + size.height + EDGE <= window.height)
		return { ...inside({ x, y: under }, size, window), covers: false };
	const over = field.y - OVER_FIELD - size.height;
	if (over >= EDGE) return { ...inside({ x, y: over }, size, window), covers: false };
	return { ...inside({ x, y: window.height }, size, window), covers: true };
}
