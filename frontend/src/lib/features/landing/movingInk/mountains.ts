// The two moving paintings: the valley at the top of the landing page, and the mountains at its
// end. Lengths are in the painting's own pixels.

export type Mountain = {
	/** How dark its ink is, from 0 to 1 */
	dark: number;
	/** How far the ink runs down before it fades into paper */
	fade: number;
	/** How strong the black line on its edge is */
	edge: number;
	/** How much brush texture shows, from 0 to 1 */
	brush: number;
	/** How fast its mist moves, in pixels each second. The curls slow down with it. */
	wind: number;
	/** Pale mist at its foot, which keeps it apart from the next mountain */
	foot: { strength: number; from: number; to: number };
};

export type Painting = {
	width: number;
	height: number;
	/** No mountain is higher than this, so nothing is painted above it */
	highest: number;
	/** True when the trees stand in front of all mist and not inside it */
	treesInFront: boolean;
	/**
	 * From the farthest to the nearest. Each one is its own layer with its own mist, and it fully
	 * covers the mountains behind it.
	 */
	mountains: Mountain[];
};

const valleyMountains: Mountain[] = [
	// Far mountains, pale and slow
	{
		dark: 0.36,
		fade: 230,
		edge: 0.34,
		brush: 0.45,
		wind: 4.5,
		foot: { strength: 0.52, from: 860, to: 1080 }
	},
	// The tall peaks under the sun
	{
		dark: 0.78,
		fade: 300,
		edge: 0.72,
		brush: 0.62,
		wind: 3.5,
		foot: { strength: 0.7, from: 960, to: 1160 }
	},
	// The long middle range
	{
		dark: 0.92,
		fade: 230,
		edge: 0.74,
		brush: 0.6,
		wind: 7,
		foot: { strength: 0.68, from: 1080, to: 1240 }
	},
	// The small mountain in the gap
	{
		dark: 0.66,
		fade: 120,
		edge: 0.6,
		brush: 0.4,
		wind: 5,
		foot: { strength: 0.52, from: 1330, to: 1480 }
	},
	// The left half mountain
	{
		dark: 0.98,
		fade: 125,
		edge: 0.8,
		brush: 0.4,
		wind: 7.5,
		foot: { strength: 0, from: 0, to: 1 }
	},
	// The right half mountain, in front
	{
		dark: 1,
		fade: 165,
		edge: 0.85,
		brush: 0.4,
		wind: 9,
		foot: { strength: 0.66, from: 1360, to: 1496 }
	}
];

export const valley: Painting = {
	width: 2600,
	height: 1500,
	highest: 540,
	treesInFront: false,
	mountains: valleyMountains
};

const endingMountains: Mountain[] = [
	// The tall pale mountains on both sides of the words
	{
		dark: 0.42,
		fade: 300,
		edge: 0.36,
		brush: 0.5,
		wind: 4.5,
		foot: { strength: 0.6, from: 640, to: 900 }
	},
	{
		dark: 0.46,
		fade: 310,
		edge: 0.38,
		brush: 0.5,
		wind: 4,
		foot: { strength: 0.6, from: 640, to: 900 }
	},
	// The pale one under the words
	{
		dark: 0.5,
		fade: 200,
		edge: 0.42,
		brush: 0.45,
		wind: 5,
		foot: { strength: 0.6, from: 760, to: 960 }
	},
	// The dark ones in front
	{
		dark: 0.86,
		fade: 250,
		edge: 0.74,
		brush: 0.6,
		wind: 6.5,
		foot: { strength: 0.62, from: 820, to: 1040 }
	},
	{
		dark: 0.9,
		fade: 260,
		edge: 0.76,
		brush: 0.6,
		wind: 6,
		foot: { strength: 0.62, from: 820, to: 1040 }
	},
	{
		dark: 0.96,
		fade: 200,
		edge: 0.8,
		brush: 0.5,
		wind: 8,
		foot: { strength: 0.6, from: 900, to: 1080 }
	}
];

export const ending: Painting = {
	width: 2800,
	height: 1200,
	highest: 90,
	treesInFront: true,
	mountains: endingMountains
};
