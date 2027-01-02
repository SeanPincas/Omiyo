<!-- The red circle with a check on the corner of a card. The check is drawn like with a brush. -->
<span aria-hidden="true">
	<svg viewBox="0 0 12 12"><path d="M3 6.3 5.2 8.4 9 4" pathLength="1" /></svg>
</span>

<style>
	span {
		position: absolute;
		z-index: 5;
		top: calc(-22 * var(--u, 1px));
		right: calc(-22 * var(--u, 1px));
		display: grid;
		place-items: center;
		width: calc(52 * var(--u, 1px));
		height: calc(52 * var(--u, 1px));
		border: 3px solid var(--color-on-sun-red);
		border-radius: 50%;
		background-color: var(--color-sun-red);
		animation: come 450ms cubic-bezier(0.22, 1.4, 0.36, 1);
	}

	svg {
		width: 82%;
	}

	path {
		fill: none;
		stroke: var(--color-on-sun-red);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		animation: draw 500ms 200ms ease-out both;
	}

	@keyframes come {
		from {
			transform: scale(0);
		}
	}

	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
	}

	/* Stacked, on phones and tablets, the cards are smaller */
	@media (max-width: 1023px) {
		span {
			top: -14px;
			right: -10px;
			width: 38px;
			height: 38px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		span,
		path {
			animation: none;
		}
	}
</style>
