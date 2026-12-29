// Turns numbers into points and round steps for a line chart.

export interface ChartBox {
	left: number;
	right: number;
	top: number;
	bottom: number;
}

export interface ChartLine {
	points: { x: number; y: number }[];
	/** The numbers beside the lines, from 0 up, and how high they are. */
	steps: { value: number; y: number }[];
}

/** 1, 2 or 5 with zeros, so the steps are easy to read: 0, 50, 100. */
function roundStep(highest: number): number {
	const rough = Math.max(highest / 3, 1);
	const size = 10 ** Math.floor(Math.log10(rough));
	return [1, 2, 5, 10].map((part) => part * size).find((step) => step >= rough)!;
}

export function chartLine(values: number[], { left, right, top, bottom }: ChartBox): ChartLine {
	const highest = Math.max(...values, 0);
	const step = roundStep(highest);
	const count = Math.max(Math.ceil(highest / step), 1);
	const heightOf = (value: number) => bottom - (value / (count * step)) * (bottom - top);

	return {
		points: values.map((value, place) => ({
			x: left + (place / Math.max(values.length - 1, 1)) * (right - left),
			y: heightOf(value)
		})),
		steps: Array.from({ length: count + 1 }, (_, place) => ({
			value: place * step,
			y: heightOf(place * step)
		}))
	};
}
