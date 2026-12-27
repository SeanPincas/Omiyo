// The canvas cannot read the page's color variables, so its two inks are here.

export type Ink = [red: number, green: number, blue: number];

/** --color-ink */
export const BLACK: Ink = [36, 35, 33];
/** --color-sun-red, a little brighter so a thin bar is clear on black */
export const RED: Ink = [205, 62, 56];

export const css = (ink: Ink, strength = 1) => `rgb(${ink.join(' ')} / ${strength})`;
