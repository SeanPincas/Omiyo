// How the bar rolls up into a ball of ink, and how the ball turns. Sizes are in CSS pixels.
//
// The ink slides along one line: straight down, then into a spiral that turns clockwise. The
// lower end of the bar goes in first and the rest follows.

export const BALL_RADIUS = 24;
/** Space between the ball and the corner of the window */
export const BALL_SPACE = 12;

const SECONDS_TO_ROLL = 1.35;
const SECONDS_TO_UNROLL = 0.6;
/** Turns per second, once it is a ball */
const CALM_TURN = 0.12;

const FULL_TURN = Math.PI * 2;

/** The spiral starts at the bar, on the right of the ball, and ends near the middle */
const WIDEST = 26;
const NARROWEST = 3;
const TIGHTER = (WIDEST - NARROWEST) / (2.25 * FULL_TURN);
export const SPIRAL_LENGTH = (WIDEST ** 2 - NARROWEST ** 2) / (2 * TIGHTER);

export type Point = { x: number; y: number };
export type RolledBar = { top: number; height: number; width: number };

/** `rolled` goes from 0, a straight bar, to 1, a ball. `turn` counts full turns. */
export type InkBall = { rolled: number; turn: number };

export const straightBar = (): InkBall => ({ rolled: 0, turn: 0 });

const between = (from: number, to: number, part: number) => from + (to - from) * part;

export const ease = (value: number) => {
	const part = Math.min(1, Math.max(0, value));
	return part * part * (3 - 2 * part);
};

/** One moment later */
export function turnBall(ball: InkBall, rolling: boolean, seconds: number): InkBall {
	const change = rolling ? seconds / SECONDS_TO_ROLL : -seconds / SECONDS_TO_UNROLL;
	const rolled = Math.min(1, Math.max(0, ball.rolled + change));
	return { rolled, turn: ball.turn + CALM_TURN * seconds };
}

/** Where the ball rests, in the lower right corner */
export const ballMiddle = (width: number, height: number): Point => ({
	x: width - BALL_SPACE - BALL_RADIUS,
	y: height - BALL_SPACE - BALL_RADIUS
});

/** A place in the spiral, `distance` pixels of ink after its start */
function spiral(distance: number, middle: Point): Point {
	const inside = Math.min(distance, SPIRAL_LENGTH);
	const radius = Math.sqrt(WIDEST ** 2 - 2 * TIGHTER * inside);
	// Down is positive on a screen, so a growing angle turns clockwise
	const angle = (WIDEST - radius) / TIGHTER;
	return { x: middle.x + Math.cos(angle) * radius, y: middle.y + Math.sin(angle) * radius };
}

/** A place on the ink. `along` is 0 at the bar's upper end and 1 at its lower end, which goes in first. */
export function inkPlace(along: number, ball: InkBall, bar: RolledBar, middle: Point) {
	const x = middle.x + WIDEST;
	// How far the lower end is past the start of the spiral: at first, and when all ink is inside
	const start = bar.top + bar.height - middle.y;
	const finish = bar.height + SPIRAL_LENGTH * 0.6;
	// It keeps the speed of the scrolling and only slows down near the end, so there is no pause
	const inward = 1 - (1 - Math.min(1, ball.rolled / 0.9)) ** 1.6;
	const front = between(start, finish, inward);
	const distance = front - (1 - along) * bar.height;

	const straight = { x, y: middle.y + distance };
	if (distance <= 0) return { ...straight, width: bar.width };

	const curled = spiral(distance, middle);
	const bend = ease(ball.rolled / 0.2);
	const thinner = Math.min(1, distance / 60) * bend;
	return {
		x: between(straight.x, curled.x, bend),
		y: between(straight.y, curled.y, bend),
		width: between(bar.width, bar.width * 0.56, thinner)
	};
}

/** How big the solid ball is. The spiral is seen first, then its gaps fill with ink. */
export const ballSize = (ball: InkBall) => BALL_RADIUS * ease((ball.rolled - 0.45) / 0.5);

/** The ball's edge is wet ink, never a perfect circle. The waves move against each other. */
export function edgeAt(angle: number, turn: number) {
	const spin = turn * FULL_TURN;
	return (
		1 +
		0.022 * Math.sin(angle * 2 - spin * 2) +
		0.018 * Math.sin(angle * 3 + spin * 3) +
		0.01 * Math.sin(angle * 7 - spin * 4)
	);
}
