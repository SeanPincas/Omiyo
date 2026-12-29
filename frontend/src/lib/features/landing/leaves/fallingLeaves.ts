// Tiny leaves that let go of the pine branch, drift with the wind and are gone before they have
// fallen far. Places are in units of the branch's own picture, which is 991 wide.

export const BRANCH_WIDTH = 991;
export const area = { width: 2100, height: 1180 };
/** How many are on their way at the same time. Some of them are still, or again, invisible. */
export const LEAVES = 11;

/** The clumps on the branch that leaves fall from */
const clumps = [
	[205, 60],
	[117, 176],
	[586, 176],
	[820, 60],
	[908, 130],
	[674, 264],
	[410, 322],
	[527, 440],
	[850, 205],
	[234, 520],
	[630, 387]
];

export interface Leaf {
	x: number;
	y: number;
	size: number;
	/** Its direction, as an angle */
	turn: number;
	/** How much of its flat side is seen, from -1 to 1 */
	open: number;
	opacity: number;
}

/** A fixed random number from 0 to 1 for each leaf, fall and question. */
function chance(leaf: number, fall: number, question: number) {
	const value = Math.sin(leaf * 91.7 + fall * 37.3 + question * 211.9) * 43758.5453;
	return value - Math.floor(value);
}

const between = (from: number, to: number, part: number) => from + (to - from) * part;

/** One leaf at a moment. When its fall is over, it starts again from another clump. */
export function leafAt(leaf: number, seconds: number): Leaf {
	const lasts = between(7, 11, chance(leaf, 0, 1));
	const time = seconds / lasts + leaf / LEAVES + chance(leaf, 0, 2) * 0.5;
	const fall = Math.floor(time);
	const part = time - fall;
	const pick = (question: number) => chance(leaf, fall, question);

	const [startX, startY] = clumps[Math.floor(pick(3) * clumps.length)];
	const swing = between(1.4, 2.4, pick(4)) * Math.PI * 2;
	const start = pick(5) * Math.PI * 2;
	const wide = between(28, 60, pick(6));
	const rocking = Math.sin(part * swing + start) - Math.sin(start);

	return {
		// The wind takes it further the longer it falls
		x: startX + between(260, 780, pick(7)) * part ** 1.25 + rocking * wide,
		// It lets go slowly
		y: startY + between(420, 560, pick(8)) * part ** 1.35 + 20 * part,
		size: between(27, 40, pick(9)),
		turn: Math.cos(part * swing + start) * 0.8 + between(-0.6, 0.6, pick(10)),
		open: Math.cos(part * between(9, 17, pick(11)) + start),
		// Appears at the branch, and is gone at the end of its fall
		opacity: Math.min(1, part / 0.08) * Math.min(1, (1 - part) / 0.4)
	};
}

type Pen = Pick<
	CanvasRenderingContext2D,
	| 'save'
	| 'restore'
	| 'translate'
	| 'rotate'
	| 'beginPath'
	| 'moveTo'
	| 'quadraticCurveTo'
	| 'fill'
	| 'fillStyle'
>;

/** One stroke of ink, pointed at both ends, that gets thin when the leaf turns its edge to us */
export function drawLeaf(pen: Pen, { x, y, size, turn, open, opacity }: Leaf) {
	const thick = size * (0.07 + 0.25 * Math.abs(open));
	pen.save();
	pen.translate(x, y);
	pen.rotate(turn);
	pen.beginPath();
	pen.moveTo(-size / 2, 0);
	pen.quadraticCurveTo(-size * 0.05, -thick, size / 2, -size * 0.06);
	pen.quadraticCurveTo(size * 0.05, thick, -size / 2, 0);
	pen.fillStyle = `rgb(36 35 33 / ${Math.round(opacity * 82)}%)`;
	pen.fill();
	pen.restore();
}
