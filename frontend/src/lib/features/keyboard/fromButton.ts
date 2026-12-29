import { prefersReducedMotion } from 'svelte/motion';

const OPENING = 460;
const CLOSING = 340;

/** The keyboard grows out of its button to its own place, or shrinks back into the button. */
export function fromButton(
	keyboard: HTMLElement,
	button: HTMLElement,
	way: 'open' | 'close'
): Animation {
	const direction = way === 'open' ? 'normal' : 'reverse';
	if (prefersReducedMotion.current) {
		return keyboard.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, direction });
	}
	const from = button.getBoundingClientRect();
	const to = keyboard.getBoundingClientRect();
	const right = from.left + from.width / 2 - (to.left + to.width / 2);
	const down = from.top + from.height / 2 - (to.top + to.height / 2);
	return keyboard.animate(
		[
			{
				transform: `translate(${right}px, ${down}px) scale(${from.width / to.width})`,
				opacity: 0
			},
			{ opacity: 1, offset: 0.35 },
			{ transform: 'none', opacity: 1 }
		],
		{
			duration: way === 'open' ? OPENING : CLOSING,
			direction,
			easing: 'cubic-bezier(0.35, 0.65, 0.2, 1)',
			fill: 'backwards'
		}
	);
}
