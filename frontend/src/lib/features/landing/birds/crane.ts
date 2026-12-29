// A crane in ink: long neck, legs held behind, a red crown. It is drawn as a simple 3D shape, so it
// turns as it flies around its ring and never flies backwards.

import type { Pose } from './flock.ts';

type CranePen = Pick<
	CanvasRenderingContext2D,
	| 'save'
	| 'restore'
	| 'translate'
	| 'rotate'
	| 'beginPath'
	| 'moveTo'
	| 'lineTo'
	| 'quadraticCurveTo'
	| 'closePath'
	| 'arc'
	| 'fill'
	| 'stroke'
	| 'fillStyle'
	| 'strokeStyle'
	| 'lineWidth'
	| 'lineCap'
>;

/** We look at the flat ring from a little above. The hero's birds use about the same angle. */
const SEEN_FROM_ABOVE = 0.38;
/** More for the wings, so both can be seen when the bird flies past */
const WINGS_FROM_ABOVE = 0.62;

const ink = (strength: number) => `rgb(36 35 33 / ${strength}%)`;
const CROWN = 'rgb(176 44 40)';

/**
 * Turns a place on the bird into a place on the canvas. `ahead` is toward its beak, `aside` toward
 * a wing, `up` toward the sky, all in wing lengths.
 */
export function projector(size: number, turn: number) {
	// Flying along the ring: this much sideways, and this much toward us
	const right = -Math.sin(turn);
	const near = Math.cos(turn);
	return (ahead: number, aside: number, up: number): [number, number] => [
		(ahead * right - aside * near) * size,
		(ahead * near * SEEN_FROM_ABOVE + aside * right * WINGS_FROM_ABOVE - up) * size
	];
}

export function drawCrane(pen: CranePen, { x, y, size, tilt, wing, tip, turn }: Pose) {
	const at = projector(size, turn);
	const middle = 0.08 + 0.3 * wing;
	const end = 0.04 + 0.62 * tip;

	const wingAt = (side: 1 | -1, strength: number) => {
		pen.beginPath();
		pen.moveTo(...at(0.17, side * 0.04, 0.03));
		pen.quadraticCurveTo(...at(0.3, side * 0.42, middle * 1.2), ...at(0.12, side * 0.62, middle));
		pen.quadraticCurveTo(
			...at(0.06, side * 0.84, (middle + end) / 2 + 0.03),
			...at(-0.16, side, end)
		);
		// The long feathers at the back
		pen.quadraticCurveTo(
			...at(-0.17, side * 0.76, (middle + end) / 2 - 0.05),
			...at(-0.2, side * 0.5, middle * 0.72)
		);
		pen.quadraticCurveTo(...at(-0.24, side * 0.24, middle * 0.3), ...at(-0.2, side * 0.03, 0));
		pen.closePath();
		pen.fillStyle = ink(strength);
		pen.fill();
	};

	pen.save();
	pen.translate(x, y);
	pen.rotate(tilt * 0.6);
	pen.lineCap = 'round';

	// The wing farther from us first
	const nearSide = Math.sin(turn) > 0 ? -1 : 1;
	wingAt(nearSide === 1 ? -1 : 1, 62);

	pen.strokeStyle = ink(80);
	pen.lineWidth = size * 0.022;
	for (const leg of [-0.025, 0.025]) {
		pen.beginPath();
		pen.moveTo(...at(-0.24, leg, 0));
		pen.lineTo(...at(-0.84, leg, -0.05));
		pen.stroke();
	}

	// The body, a drop of ink between the tail and the neck
	pen.beginPath();
	pen.moveTo(...at(-0.36, 0, 0.02));
	pen.quadraticCurveTo(...at(-0.04, 0, 0.13), ...at(0.3, 0, 0.03));
	pen.quadraticCurveTo(...at(0.02, 0, -0.13), ...at(-0.36, 0, 0.02));
	pen.fillStyle = ink(84);
	pen.fill();

	pen.strokeStyle = ink(84);
	pen.lineWidth = size * 0.05;
	pen.beginPath();
	pen.moveTo(...at(0.24, 0, 0.02));
	pen.quadraticCurveTo(...at(0.48, 0, -0.02), ...at(0.7, 0, 0.07));
	pen.stroke();
	pen.lineWidth = size * 0.022;
	pen.beginPath();
	pen.moveTo(...at(0.7, 0, 0.07));
	pen.lineTo(...at(0.88, 0, 0.06));
	pen.stroke();

	wingAt(nearSide, 80);

	pen.beginPath();
	pen.arc(...at(0.7, 0, 0.085), size * 0.042, 0, Math.PI * 2);
	pen.fillStyle = CROWN;
	pen.fill();
	pen.restore();
}
