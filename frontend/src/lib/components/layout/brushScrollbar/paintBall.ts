import {
	ballSize,
	BALL_RADIUS,
	ease,
	edgeAt,
	inkPlace,
	type InkBall,
	type Point,
	type RolledBar
} from './inkBall.ts';
import { css, type Ink } from './inkColors.ts';

const COIL_STEPS = 110;
const EDGE_STEPS = 72;

/** Brush strokes that turn with the ball. Sizes are shares of its radius, places are shares of a turn. */
const STROKES = [
	{ from: 0, long: 0.42, distance: 0.87, width: 0.12, strength: 0.95, speed: 1 },
	{ from: 0.5, long: 0.36, distance: 0.84, width: 0.09, strength: 0.9, speed: 1 },
	{ from: 0.3, long: 0.24, distance: 0.95, width: 0.05, strength: 0.8, speed: 1.6 },
	{ from: 0.82, long: 0.3, distance: 0.74, width: 0.035, strength: 0.55, speed: 1.3 },
	{ from: 0.12, long: 0.3, distance: 0.7, width: 0.03, strength: 0.45, speed: 0.7 }
];
/** Loose ink around the ball, in its own color */
const LOOSE = [
	{ from: 0.1, long: 0.2, distance: 1.07, width: 0.05, strength: 1, speed: 1 },
	{ from: 0.62, long: 0.16, distance: 1.09, width: 0.04, strength: 1, speed: 1.3 }
];

type Stroke = (typeof STROKES)[number];

/** A stroke that is thickest near its head and lifts off at its tail */
function paintStroke(
	context: CanvasRenderingContext2D,
	middle: Point,
	stroke: Stroke,
	turn: number,
	size: number
) {
	const steps = 26;
	const outer: Point[] = [];
	const inner: Point[] = [];
	for (let step = 0; step <= steps; step++) {
		const part = step / steps;
		const angle = (stroke.from + turn * stroke.speed + part * stroke.long) * Math.PI * 2;
		const half = (stroke.width / 2) * Math.sin(Math.PI * part ** 1.7) ** 0.8;
		const distance = stroke.distance + 0.03 * Math.sin(part * 5 + stroke.from * 9);
		for (const [side, away] of [
			[outer, distance + half],
			[inner, distance - half]
		] as const) {
			side.push({
				x: middle.x + Math.cos(angle) * away * size,
				y: middle.y + Math.sin(angle) * away * size
			});
		}
	}
	context.beginPath();
	for (const { x, y } of [...outer, ...inner.reverse()]) context.lineTo(x, y);
	context.fill();
}

/** Draws the ink anywhere between a bar and a ball. `accent` is the other ink, swirling in it. */
export function paintBall(
	context: CanvasRenderingContext2D,
	ball: InkBall,
	place: { bar: RolledBar; middle: Point },
	inks: { inkAt: (y: number) => Ink; base: Ink; accent: Ink }
) {
	const { canvas } = context;
	const sharpness = canvas.width / canvas.clientWidth;
	context.setTransform(1, 0, 0, 1, 0, 0);
	context.clearRect(0, 0, canvas.width, canvas.height);
	context.scale(sharpness, sharpness);
	const { middle } = place;
	const size = ballSize(ball);

	// The long ink, until the ball covers it
	if (size < BALL_RADIUS) {
		context.lineCap = 'round';
		const at = (along: number) => inkPlace(along, ball, place.bar, middle);
		// Half of the brush is the round tip
		const tip = place.bar.width / 2 / place.bar.height;
		let last = at(tip);
		for (let step = 1; step <= COIL_STEPS; step++) {
			const next = at(tip + (step / COIL_STEPS) * (1 - tip * 2));
			context.strokeStyle = css(inks.inkAt(next.y));
			context.lineWidth = next.width;
			context.beginPath();
			context.moveTo(last.x, last.y);
			context.lineTo(next.x, next.y);
			context.stroke();
			last = next;
		}
	}
	if (size === 0) return;

	context.fillStyle = css(inks.base);
	context.beginPath();
	for (let step = 0; step < EDGE_STEPS; step++) {
		const angle = (step / EDGE_STEPS) * Math.PI * 2;
		const distance = size * edgeAt(angle, ball.turn);
		context.lineTo(middle.x + Math.cos(angle) * distance, middle.y + Math.sin(angle) * distance);
	}
	context.fill();

	const strokes = ease((ball.rolled - 0.6) / 0.4);
	for (const stroke of LOOSE) paintStroke(context, middle, stroke, ball.turn, size);
	for (const stroke of STROKES) {
		context.fillStyle = css(inks.accent, stroke.strength * strokes);
		paintStroke(context, middle, stroke, ball.turn, size);
	}
}
