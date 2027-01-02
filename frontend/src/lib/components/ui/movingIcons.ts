// Icons that @jis3r/icons does not have yet. The drawings are Lucide's (ISC License, Lucide Icons and
// Contributors). Each part gets one of the moves of MovingDrawing.svelte.
//
// Moon, graduation cap, leaf, palette, cup and earth move like in lucide-animated (MIT License, pqoqubbw),
// which is made for React. The others have a move of our own.

export type Move =
	| 'still'
	| 'draw'
	| 'pop'
	| 'lift'
	| 'back'
	| 'sway'
	| 'swing'
	| 'hop'
	| 'drift'
	| 'turn'
	| 'flap'
	| 'shake';

/** A line, or another shape such as a circle */
type Shape = string | { tag: 'circle' | 'rect'; [attribute: string]: string };

export interface MovingIcon {
	parts: [move: Move, shape: Shape][];
}

export const Backspace: MovingIcon = {
	parts: [
		[
			'back',
			'M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z'
		],
		['back', 'm12 9 6 6'],
		['back', 'm18 9-6 6']
	]
};

export const BookOpen: MovingIcon = {
	parts: [
		['still', 'M12 5v16'],
		[
			'flap',
			'M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z'
		]
	]
};

export const CupSoda: MovingIcon = {
	parts: [
		['still', 'm6 8 1.75 12.28a2 2 0 0 0 2 1.72h4.54a2 2 0 0 0 2-1.72L18 8'],
		['still', 'M5 8h14'],
		['draw', 'M7 15a6.47 6.47 0 0 1 5 0 6.47 6.47 0 0 0 5 0'],
		['lift', 'm12 8 1-6h2']
	]
};

export const Drama: MovingIcon = {
	parts: [
		['sway', 'M10 11h.01'],
		['sway', 'M14 6h.01'],
		['sway', 'M18 6h.01'],
		['sway', 'M6.5 13.1h.01'],
		['sway', 'M22 5c0 9-4 12-6 12s-6-3-6-12q0-3 6-3c6 0 6 1 6 3'],
		['sway', 'M17.4 9.9c-.8.8-2 .8-2.8 0'],
		[
			'sway',
			'M10.1 7.1C9 7.2 7.7 7.7 6 8.6c-3.5 2-4.7 3.9-3.7 5.6 4.5 7.8 9.5 8.4 11.2 7.4.9-.5 1.9-2.1 1.9-4.7'
		],
		['sway', 'M9.1 16.5c.3-1.1 1.4-1.7 2.4-1.4']
	]
};

export const Earth: MovingIcon = {
	parts: [
		['draw', 'M21.54 15H17a2 2 0 0 0-2 2v4.54'],
		[
			'draw',
			'M7 3.34V5a3 3 0 0 0 3 3 2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17'
		],
		['draw', 'M11 21.95V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05'],
		['still', { tag: 'circle', cx: '12', cy: '12', r: '10' }]
	]
};

export const EighthNotes: MovingIcon = {
	parts: [
		['sway', 'M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19'],
		['sway', { tag: 'circle', cx: '18', cy: '16', r: '3' }],
		['sway', { tag: 'circle', cx: '6', cy: '19', r: '3' }]
	]
};

export const Globe: MovingIcon = {
	parts: [
		['still', { tag: 'circle', cx: '12', cy: '12', r: '10' }],
		['turn', 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20'],
		['still', 'M2 12h20']
	]
};

export const GraduationCap: MovingIcon = {
	parts: [
		[
			'hop',
			'M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z'
		],
		['swing', 'M22 10v6'],
		['hop', 'M6 12.5V16a6 3 0 0 0 12 0v-3.5']
	]
};

export const Laptop: MovingIcon = {
	parts: [
		[
			'draw',
			'M18 5a2 2 0 0 1 2 2v8.526a2 2 0 0 0 .212.897l1.068 2.127a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45l1.068-2.127A2 2 0 0 0 4 15.526V7a2 2 0 0 1 2-2z'
		],
		['still', 'M20.054 15.987H3.946']
	]
};

export const Leaf: MovingIcon = {
	parts: [
		[
			'drift',
			'M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20'
		],
		['drift', 'M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13']
	]
};

export const List: MovingIcon = {
	parts: [
		['pop', 'M3 5h.01'],
		['pop', 'M3 12h.01'],
		['pop', 'M3 19h.01'],
		['draw', 'M8 5h13'],
		['draw', 'M8 12h13'],
		['draw', 'M8 19h13']
	]
};

export const Mail: MovingIcon = {
	parts: [
		['draw', 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7'],
		['still', { tag: 'rect', x: '2', y: '4', width: '20', height: '16', rx: '2' }]
	]
};

export const Menu: MovingIcon = {
	parts: [
		['draw', 'M4 5h16'],
		['draw', 'M4 12h16'],
		['draw', 'M4 19h16']
	]
};

export const Moon: MovingIcon = {
	parts: [
		[
			'sway',
			'M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401'
		]
	]
};

export const Palette: MovingIcon = {
	parts: [
		[
			'draw',
			'M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z'
		],
		['pop', { tag: 'circle', cx: '13.5', cy: '6.5', r: '.5', fill: 'currentColor' }],
		['pop', { tag: 'circle', cx: '17.5', cy: '10.5', r: '.5', fill: 'currentColor' }],
		['pop', { tag: 'circle', cx: '6.5', cy: '12.5', r: '.5', fill: 'currentColor' }],
		['pop', { tag: 'circle', cx: '8.5', cy: '7.5', r: '.5', fill: 'currentColor' }]
	]
};

export const PawPrint: MovingIcon = {
	parts: [
		['pop', { tag: 'circle', cx: '11', cy: '4', r: '2' }],
		['pop', { tag: 'circle', cx: '18', cy: '8', r: '2' }],
		['pop', { tag: 'circle', cx: '20', cy: '16', r: '2' }],
		[
			'pop',
			'M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z'
		]
	]
};

export const Shirt: MovingIcon = {
	parts: [
		[
			'sway',
			'M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23'
		]
	]
};

export const ShoppingBag: MovingIcon = {
	parts: [
		['draw', 'M16 10a4 4 0 0 1-8 0'],
		['still', 'M3.103 6.034h17.794'],
		[
			'still',
			'M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z'
		]
	]
};

export const Pause: MovingIcon = {
	parts: [
		['hop', { tag: 'rect', x: '14', y: '3', width: '5', height: '18', rx: '1' }],
		['hop', { tag: 'rect', x: '5', y: '3', width: '5', height: '18', rx: '1' }]
	]
};

export const ToTop: MovingIcon = {
	parts: [
		['still', 'M5 3h14'],
		['lift', 'm18 13-6-6-6 6'],
		['lift', 'M12 7v14']
	]
};

export const TrainFront: MovingIcon = {
	parts: [
		['shake', 'M8 3.1V7a4 4 0 0 0 8 0V3.1'],
		['shake', 'm9 15-1-1'],
		['shake', 'm15 15 1-1'],
		['shake', 'M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z'],
		['shake', 'm8 19-2 3'],
		['shake', 'm16 19 2 3']
	]
};

export const Utensils: MovingIcon = {
	parts: [
		['sway', 'M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2'],
		['sway', 'M7 2v20'],
		['sway', 'M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7']
	]
};
