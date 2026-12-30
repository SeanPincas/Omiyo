import { BAR, GAP, type Cloud, type Span } from './cloudLife.ts';

/** A little into the bars, so no line shows where they meet */
const INTO = 0.4;

const middleOf = (spans: Span[]) =>
	(Math.min(...spans.map(([from]) => from)) + Math.max(...spans.map(([, to]) => to))) / 2;

/** Its sides curve inwards, so two bars flow into each other. */
function neck(pen: CanvasRenderingContext2D, [from, to]: Span, top: number) {
	const half = GAP / 2;
	pen.moveTo(from - half, top - INTO);
	pen.lineTo(to + half, top - INTO);
	pen.arc(to + half, top + half, half, -Math.PI / 2, Math.PI / 2, true);
	pen.lineTo(from - half, top + GAP + INTO);
	pen.arc(from - half, top + half, half, Math.PI / 2, -Math.PI / 2, true);
	pen.closePath();
}

/** Draws a cloud around the pen's zero point, in units, with the pen's color. */
export function drawCloud(pen: CanvasRenderingContext2D, { rows, necks, drift, shown }: Cloud) {
	if (!shown) return;
	pen.save();
	pen.globalAlpha *= shown;
	pen.translate(drift - middleOf(rows[0]), -(rows.length * (BAR + GAP) - GAP) / 2);
	// One shape, so a pale cloud has the same tone everywhere
	pen.beginPath();
	rows.forEach((bars, row) => {
		for (const [from, to] of bars) pen.roundRect(from, row * (BAR + GAP), to - from, BAR, BAR / 2);
	});
	necks.forEach((spans, row) => {
		for (const span of spans) neck(pen, span, row * (BAR + GAP) + BAR);
	});
	pen.fill();
	pen.restore();
}
