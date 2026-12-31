/** The page numbers to show: the first, the last and the ones around this page. "…" is for the rest. */
export function pageNumbers(page: number, last: number): (number | '…')[] {
	const shown: (number | '…')[] = [];
	for (let number = 1; number <= last; number += 1) {
		// Near an end, five in a row, so the buttons do not jump
		const near =
			Math.abs(number - page) <= 1 ||
			(page <= 3 && number <= 4) ||
			(page >= last - 2 && number >= last - 3);
		if (number === 1 || number === last || near) shown.push(number);
		else if (shown.at(-1) !== '…') shown.push('…');
	}
	return shown;
}
