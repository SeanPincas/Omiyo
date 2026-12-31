import { categoryIcon } from '#lib/components/ui/categoryIcons.ts';
import { withSoftHyphen } from './softHyphen.ts';
import type { Category } from '#lib/types/backend.ts';

/** The categories as choices for a Dropdown, each with its icon. */
export const categoryChoices = (categories: Category[]) =>
	categories.map(({ id, name, icon }) => ({
		value: String(id),
		text: name,
		tileText: withSoftHyphen(name),
		icon: categoryIcon(icon)
	}));
