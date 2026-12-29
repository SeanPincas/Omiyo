// How many words each amount shows. Users choose the amounts on the Settings page, and every
// feature has its own.

import type { Preferences } from '#lib/types/backend.ts';

export type Amount = Preferences['words_on_home'];

export const wordsOnHome: Record<Amount, number> = { calm: 3, steady: 5, intense: 8 };
export const wordsOfTheDay: Record<Amount, number> = { calm: 1, steady: 3, intense: 5 };
export const wordsPerPractice: Record<Amount, number> = { calm: 5, steady: 10, intense: 20 };
/** The small practice on Home brings this many questions a day */
export const questionsOnHome: Record<Amount, number> = { calm: 3, steady: 5, intense: 8 };

export const weeklyGoals = [10, 20, 30, 50, 100];
