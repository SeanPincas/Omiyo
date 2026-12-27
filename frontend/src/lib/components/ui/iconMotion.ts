import type { Attachment } from 'svelte/attachments';

/** Long enough for the slowest icon to finish once. */
const PLAY_TIME = 1200;

/** Plays an icon once when its button or link is pointed at or reached with the keyboard. */
export function playWithParent(setPlaying: (playing: boolean) => void): Attachment<HTMLElement> {
	return (icon) => {
		const parent = icon.closest('a, button');
		if (!parent) return;

		const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
		let timer: ReturnType<typeof setTimeout> | undefined;

		function play() {
			if (lessMotion.matches || timer) return;
			setPlaying(true);
			timer = setTimeout(() => {
				setPlaying(false);
				timer = undefined;
			}, PLAY_TIME);
		}

		parent.addEventListener('pointerenter', play);
		parent.addEventListener('focus', play);

		return () => {
			clearTimeout(timer);
			parent.removeEventListener('pointerenter', play);
			parent.removeEventListener('focus', play);
		};
	};
}
