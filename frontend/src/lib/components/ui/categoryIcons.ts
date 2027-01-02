// The icons a category can have. The backend saves the name on the left in the category's `icon`.
// Users pick from this list when they add a category. An unknown name shows the plain tag.
//
// From the same two places as appIcons.ts, so all of them move.

import Clock from '@jis3r/icons/icons/clock';
import Heart from '@jis3r/icons/icons/heart';
import MessageCircle from '@jis3r/icons/icons/message-circle';
import Sun from '@jis3r/icons/icons/sun';
import Telescope from '@jis3r/icons/icons/telescope';
import Briefcase from '@jis3r/icons/icons/briefcase';
import Plane from '@jis3r/icons/icons/plane';
import Users from '@jis3r/icons/icons/users';
import { CategoryIcon, HomeIcon, type AppIcon } from './appIcons.ts';
import {
	BookOpen,
	CupSoda,
	Drama,
	Earth,
	EighthNotes,
	GraduationCap,
	Laptop,
	Leaf,
	Palette,
	PawPrint,
	Shirt,
	ShoppingBag,
	TrainFront,
	Utensils
} from './movingIcons.ts';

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
	['music', EighthNotes],
	['shirt', Shirt],
	['shopping-bag', ShoppingBag],
	['clock', Clock],
	['book-open', BookOpen],
	['palette', Palette],
	['tag', CategoryIcon]
]);

export const categoryIconNames = [...categoryIcons.keys()];

export const categoryIcon = (name: string | null) => categoryIcons.get(name ?? '') ?? CategoryIcon;
