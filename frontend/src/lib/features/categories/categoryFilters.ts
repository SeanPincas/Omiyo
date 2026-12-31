import { WordsIcon, type AppIcon } from '#lib/components/ui/appIcons.ts';
import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
import type { Category } from '#lib/types/backend.ts';

export interface CategoryFilter {
	/** Nothing means every category */
	id?: number;
	name: string;
	icon: AppIcon;
	count: number;
}

/** All words first, then every category with how many words it has. One without words is not in `counts`. */
export const categoryFilters = (
	categories: Category[],
	counts: Record<number, number>,
	total: number
): CategoryFilter[] => [
	{ name: 'All words', icon: WordsIcon, count: total },
	...categories.map(({ id, name, icon }) => ({
		id,
		name,
		icon: categoryIcon(icon),
		count: counts[id] ?? 0
	}))
];
