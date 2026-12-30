// The life of one flat Japanese cloud: rounded bars in rows, held together by necks. It grows out of its
// necks, flows like liquid while it lives, melts away, and comes back in a new form. Every moment is
// worked out from the time alone, so a cloud and its reflection are always the same.

/** From where to where, in units. A bar is 10 units high. */
export type Span = [from: number, to: number];

export interface CloudPlace {
	/** Its middle: in widths of the sky, and in units from the top */
	x: number;
	y: number;
	/** How large a unit is here, beside the other clouds */
	size: number;
	/** Gives it its own forms and its own time */
	seed: number;
}

export interface Cloud {
	/** The bars of each row, from the top */
	rows: Span[][];
	/** The necks under each row, to the next one */
	necks: Span[][];
	/** How far it has drifted, in units */
	drift: number;
	/** 0 is gone, 1 is fully there */
	shown: number;
}

export const BAR = 10;
export const GAP = 9;

/** How long a form lives, with the time to appear, to melt and to stay away */
const LIFE = 27;
const APPEAR = 5;
const MELT = 5;
const AWAY = 2;

/** Room that a bar needs beside a neck: its own round end and the curve of the neck */
const BESIDE = BAR / 2 + GAP / 2;
/** How far the end of a bar flows to each side */
const FLOW = 15;
const WIDEST_NECK = 26;
/** Rows share at least this much, so a neck fits at any moment */
const SHARED = 2 * FLOW + WIDEST_NECK + 2 * BESIDE;
/** How far a bar parts at most. It needs a neck on each side of the opening. */
const OPENING = 22;
const SHARED_BY_PARTING = 2 * SHARED + OPENING - 2 * FLOW;
const DRIFT_PER_SECOND = 0.9;
/** Everything above runs this much slower than the clock. Less is calmer. */
const PACE = 0.4;

/** The same numbers for the same seed */
function numbersFrom(seed: number) {
	let state = Math.imul(seed + 1, 0x9e3779b1);
	return (from = 0, to = 1) => {
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), state | 1);
		mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
		return from + (((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32) * (to - from);
	};
}

/** A slow, uneven flow between -1 and 1. Two waves that never meet at the same place. */
type Flow = (seconds: number) => number;
function flowFrom(number: ReturnType<typeof numbersFrom>): Flow {
	const [slow, quick, one, two] = [
		number(0.2, 0.42),
		number(0.5, 0.95),
		number(0, 7),
		number(0, 7)
	];
	return (seconds) =>
		0.66 * Math.sin(seconds * slow + one) + 0.34 * Math.sin(seconds * quick + two);
}

const smooth = (part: number) => {
	const x = Math.min(1, Math.max(0, part));
	return x * x * (3 - 2 * x);
};
const between = (from: number, to: number, part: number) => from + (to - from) * part;

/** One form of a cloud, before it flows */
function formFrom(number: ReturnType<typeof numbersFrom>) {
	const count = Math.floor(number(2, 4.4));
	// Only the last row can part, because the rows between hold two others together
	const parting = number() < 0.55;
	const rows: { span: Span; ends: [Flow, Flow] }[] = [];
	for (let index = 0; index < count; index++) {
		const shared = parting && index === count - 1 ? SHARED_BY_PARTING : SHARED;
		const width =
			parting && index >= count - 2 ? number(SHARED_BY_PARTING + 4, 212) : number(SHARED + 8, 178);
		const above = rows.at(-1)?.span;
		// Anywhere, as long as it shares enough with the row above
		const from = above ? number(above[0] + shared - width, above[1] - shared) : 0;
		rows.push({ span: [from, from + width], ends: [flowFrom(number), flowFrom(number)] });
	}
	const links = rows.slice(1).map(() => ({
		place: flowFrom(number),
		width: flowFrom(number)
	}));
	/** Below zero the two halves lie over each other, so the bar looks whole */
	const opening = parting ? flowFrom(number) : undefined;
	return { rows, links, opening };
}

/** What a cloud looks like at a moment */
export function cloudAt({ seed }: CloudPlace, seconds: number): Cloud {
	// Every cloud is well into a life when the page opens
	const time = seconds * PACE + APPEAR + 2 + ((seed * 7.3) % (LIFE - APPEAR - MELT - AWAY - 4));
	const round = Math.floor(time / LIFE);
	const age = time - round * LIFE;
	const { rows: form, links, opening } = formFrom(numbersFrom(seed * 1013 + round));
	const shown = smooth(age / APPEAR) * smooth((LIFE - AWAY - age) / MELT);

	const flowing = form.map(({ span, ends }): Span => [
		span[0] + FLOW * ends[0](time),
		span[1] + FLOW * ends[1](time)
	]);
	const rows: Span[][] = flowing.map((span) => [span]);
	const necks: Span[][] = links.map(({ place, width }, index) => {
		const [above, below] = [flowing[index], flowing[index + 1]];
		const from = Math.max(above[0], below[0]) + BESIDE;
		const to = Math.min(above[1], below[1]) - BESIDE;
		const half = between(6, WIDEST_NECK / 2, (width(time) + 1) / 2);
		const neckIn = ([start, end]: Span): Span => {
			const middle = between(start + half, end - half, 0.5 + 0.45 * place(time));
			return [middle - half, middle + half];
		};
		if (!opening || index < links.length - 1) return [neckIn([from, to])];
		const open = OPENING * opening(time);
		const middle = (from + to) / 2;
		rows[index + 1] = [
			[below[0], middle - open / 2],
			[middle + open / 2, below[1]]
		];
		return [
			neckIn([from, middle - Math.abs(open) / 2 - BESIDE]),
			neckIn([middle + Math.abs(open) / 2 + BESIDE, to])
		];
	});

	return {
		rows: rows.map((bars, index) => bars.map((bar) => grown(bar, index, necks, shown))),
		necks,
		drift: (age - LIFE / 2) * DRIFT_PER_SECOND,
		shown
	};
}

/** A young bar is just wide enough for its necks. It grows from there, and melts back to it. */
function grown([from, to]: Span, row: number, necks: Span[][], part: number): Span {
	const own = [...(necks[row - 1] ?? []), ...(necks[row] ?? [])].filter(
		([start, end]) => start >= from && end <= to
	);
	return [
		between(Math.min(...own.map(([start]) => start)) - BESIDE, from, part),
		between(Math.max(...own.map(([, end]) => end)) + BESIDE, to, part)
	];
}
