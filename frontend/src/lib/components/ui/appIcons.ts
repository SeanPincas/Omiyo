// Which icon means what. One meaning, one icon, everywhere in Omiyo.
//
// Every icon moves once when its button is pointed at. Most come from @jis3r/icons, the Svelte version of
// lucide-animated. What it lacks is in movingIcons.ts. Both are Lucide drawings, so they match.

import type { Component } from 'svelte';
import type { MovingIcon } from './movingIcons.ts';

export type AppIcon =
	Component<{ size?: number; strokeWidth?: number; animate?: boolean }> | MovingIcon;

// Places
export { default as HomeIcon } from '@jis3r/icons/icons/house';
export { default as WordsIcon } from '@jis3r/icons/icons/book-open-text';
export { default as CategoryIcon } from '@jis3r/icons/icons/tag';
export { default as GameIcon } from '@jis3r/icons/icons/gallery-vertical-end';
export { default as ActivityIcon } from '@jis3r/icons/icons/history';
export { default as SettingsIcon } from '@jis3r/icons/icons/settings';
export { default as AccountIcon } from '@jis3r/icons/icons/user';

/** Something is written there */
export { default as WrittenIcon } from '@jis3r/icons/icons/bookmark-check';
export { default as ToLearnIcon } from '@jis3r/icons/icons/bookmark';

// Actions
export { default as AddIcon } from '@jis3r/icons/icons/plus';
export { default as EditIcon } from '@jis3r/icons/icons/pencil';
export { default as DeleteIcon } from '@jis3r/icons/icons/trash-2';
export { default as SearchIcon } from '@jis3r/icons/icons/search';
export { default as FilterIcon } from '@jis3r/icons/icons/sliders-horizontal';
export { default as CloseIcon } from '@jis3r/icons/icons/x';
export { default as SaveIcon } from '@jis3r/icons/icons/check';
export { default as NoteIcon } from '@jis3r/icons/icons/notebook-pen';
export { default as ExampleIcon } from '@jis3r/icons/icons/message-square-quote';
export { default as ShowIcon } from '@jis3r/icons/icons/eye';
export { default as AgainIcon } from '@jis3r/icons/icons/rotate-ccw';
export { default as BackIcon } from '@jis3r/icons/icons/arrow-left';
export { default as NextIcon } from '@jis3r/icons/icons/arrow-right';
export { default as LeftIcon } from '@jis3r/icons/icons/chevron-left';
export { default as RightIcon } from '@jis3r/icons/icons/chevron-right';
export { default as OpenIcon } from '@jis3r/icons/icons/chevron-down';
export { default as PlayIcon } from '@jis3r/icons/icons/play';
export { default as AToZIcon } from '@jis3r/icons/icons/arrow-down-a-z';
export { default as ZToAIcon } from '@jis3r/icons/icons/arrow-down-z-a';
export { default as NewestIcon } from '@jis3r/icons/icons/arrow-down-1-0';
export { default as OldestIcon } from '@jis3r/icons/icons/arrow-down-0-1';
export { default as KeyboardIcon } from '@jis3r/icons/icons/keyboard';
export { default as GridViewIcon } from '@jis3r/icons/icons/layout-grid';
export { default as LogInIcon } from '@jis3r/icons/icons/log-in';
export { default as LogOutIcon } from '@jis3r/icons/icons/log-out';

export { default as ShiftIcon } from '@jis3r/icons/icons/arrow-big-up';
export { default as SunIcon } from '@jis3r/icons/icons/sun';
export { default as StatsIcon } from '@jis3r/icons/icons/chart-no-axes-column';
export {
	Backspace as EraseIcon,
	Globe as WebsiteIcon,
	List as ListViewIcon,
	Mail as EmailIcon,
	Menu as MenuIcon,
	Moon as MoonIcon,
	Pause as PauseIcon,
	ToTop as ToTopIcon
} from './movingIcons.ts';

// Messages
export { default as SuccessIcon } from '@jis3r/icons/icons/circle-check';
export { default as WarningIcon } from '@jis3r/icons/icons/triangle-alert';
export { default as ErrorIcon } from '@jis3r/icons/icons/circle-alert';
