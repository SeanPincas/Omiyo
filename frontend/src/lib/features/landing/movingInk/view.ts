/** The part of the painting that shows on screen, measured in the painting's own pixels. */
export type View = { x: number; y: number; width: number; height: number };

/** The part of the painting shown, following the picture's `object-fit` and `object-position`. */
export function shownPart(
	painting: { width: number; height: number },
	width: number,
	height: number,
	fit: string,
	acrossPercent: number
): View {
	if (fit !== 'cover') return { x: 0, y: 0, width: painting.width, height: painting.height };

	const scale = Math.max(width / painting.width, height / painting.height);
	const shownWidth = width / scale;
	return {
		x: (painting.width - shownWidth) * (acrossPercent / 100),
		y: 0,
		width: shownWidth,
		height: height / scale
	};
}
