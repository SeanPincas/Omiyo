// A rank is a cherry blossom: the better the game, the more petals are open.

import type { PracticeStats } from '#lib/types/backend.ts';

export type Rank = PracticeStats['last_games'][number]['rank'];

const OPEN: Record<Rank, number> = { S: 5, A: 5, B: 4, C: 3, D: 2, E: 1 };

/** How many of the five petals are open. Without a rank all are still closed. */
export const openPetals = (rank: Rank | null) => (rank ? OPEN[rank] : 0);
