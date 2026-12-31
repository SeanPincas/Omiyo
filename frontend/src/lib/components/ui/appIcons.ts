// Which icon means what. One meaning, one icon, everywhere in Omiyo.
//
// Animated icons come from @jis3r/icons. If it lacks one, use the still version from
// @lucide/svelte: both are Lucide drawings, so they match.

import type { Component } from 'svelte';
import ArrowBigUp from '@lucide/svelte/icons/arrow-big-up';
import ArrowUpToLine from '@lucide/svelte/icons/arrow-up-to-line';
import Delete from '@lucide/svelte/icons/delete';
import Globe from '@lucide/svelte/icons/globe';
import Mail from '@lucide/svelte/icons/mail';
import ChartNoAxesColumn from '@lucide/svelte/icons/chart-no-axes-column';
import List from '@lucide/svelte/icons/list';
import Menu from '@lucide/svelte/icons/menu';
import Moon from '@lucide/svelte/icons/moon';
import Sun from '@lucide/svelte/icons/sun';

export type AppIcon = Component<{ size?: number; strokeWidth?: number; animate?: boolean }>;

// Places
export { default as HomeIcon } from '@jis3r/icons/icons/house';
export { default as WordsIcon } from '@jis3r/icons/icons/book-open-text';
export { default as CategoryIcon } from '@jis3r/icons/icons/tag';
export { default as GameIcon } from '@jis3r/icons/icons/gallery-vertical-end';
export { default as ActivityIcon } from '@jis3r/icons/icons/history';
export { default as SettingsIcon } from '@jis3r/icons/icons/settings';
export { default as AccountIcon } from '@jis3r/icons/icons/user';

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
export { default as KeyboardIcon } from '@jis3r/icons/icons/keyboard';
export { default as GridViewIcon } from '@jis3r/icons/icons/layout-grid';
export { default as LogInIcon } from '@jis3r/icons/icons/log-in';
export { default as LogOutIcon } from '@jis3r/icons/icons/log-out';

// Still, because the animated set does not have these
export const EraseIcon = Delete as unknown as AppIcon;
export const ShiftIcon = ArrowBigUp as unknown as AppIcon;
export const SunIcon = Sun as unknown as AppIcon;
export const MoonIcon = Moon as unknown as AppIcon;
export const ToTopIcon = ArrowUpToLine as unknown as AppIcon;
export const StatsIcon = ChartNoAxesColumn as unknown as AppIcon;
export const ListViewIcon = List as unknown as AppIcon;
export const MenuIcon = Menu as unknown as AppIcon;
export const EmailIcon = Mail as unknown as AppIcon;
export const WebsiteIcon = Globe as unknown as AppIcon;

// Messages
export { default as SuccessIcon } from '@jis3r/icons/icons/circle-check';
export { default as WarningIcon } from '@jis3r/icons/icons/triangle-alert';
export { default as ErrorIcon } from '@jis3r/icons/icons/circle-alert';
