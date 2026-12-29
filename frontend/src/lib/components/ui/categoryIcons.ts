// The icons a category can have. The backend saves the name on the left in the category's `icon`.
// Users pick from this list when they add a category. An unknown name shows the plain tag.
//
// From the same two Lucide sets as appIcons.ts: animated where there is one, still where not.

import BookOpen from '@lucide/svelte/icons/book-open';
import Clock from '@lucide/svelte/icons/clock';
import Drama from '@lucide/svelte/icons/drama';
import GraduationCap from '@lucide/svelte/icons/graduation-cap';
import Heart from '@lucide/svelte/icons/heart';
import Leaf from '@lucide/svelte/icons/leaf';
import MessageCircle from '@lucide/svelte/icons/message-circle';
import Music from '@lucide/svelte/icons/music';
import Palette from '@lucide/svelte/icons/palette';
import PawPrint from '@lucide/svelte/icons/paw-print';
import Shirt from '@lucide/svelte/icons/shirt';
import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
import Sun from '@lucide/svelte/icons/sun';
import Telescope from '@lucide/svelte/icons/telescope';
import TrainFront from '@lucide/svelte/icons/train-front';
import Utensils from '@lucide/svelte/icons/utensils';
import Briefcase from '@lucide/svelte/icons/briefcase';
import CupSoda from '@lucide/svelte/icons/cup-soda';
import Earth from '@lucide/svelte/icons/earth';
import Laptop from '@lucide/svelte/icons/laptop';
import Plane from '@lucide/svelte/icons/plane';
import Users from '@lucide/svelte/icons/users';
import { CategoryIcon, HomeIcon, type AppIcon } from './appIcons.ts';

const categoryIcons = new Map<string, AppIcon>([
	['drama', Drama],
	['graduation-cap', GraduationCap],
	['house', HomeIcon],
	['leaf', Leaf],
	['message-circle', MessageCircle],
	['paw-print', PawPrint],
	['sun', Sun],
	['telescope', Telescope],
	['train-front', TrainFront],
	['utensils', Utensils],
	['briefcase', Briefcase],
	['cup-soda', CupSoda],
	['earth', Earth],
	['laptop', Laptop],
	['plane', Plane],
	['users', Users],
	['heart', Heart],
	['music', Music],
	['shirt', Shirt],
	['shopping-bag', ShoppingBag],
	['clock', Clock],
	['book-open', BookOpen],
	['palette', Palette],
	['tag', CategoryIcon]
]);

export const categoryIconNames = [...categoryIcons.keys()];

export const categoryIcon = (name: string | null) => categoryIcons.get(name ?? '') ?? CategoryIcon;
