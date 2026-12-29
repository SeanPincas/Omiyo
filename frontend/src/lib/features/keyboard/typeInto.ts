// Types into a text field the way a real keyboard does, so every field on the site can stay as it is:
// it gets the same "input" event.

export type TextField = HTMLInputElement | HTMLTextAreaElement;

const TEXT_TYPES = ['text', 'search', 'email', 'password', 'tel', 'url'];
export const TEXT_FIELDS = `textarea, ${TEXT_TYPES.map((type) => `input[type="${type}"]`).join(', ')}, input:not([type])`;

export function isTextField(element: unknown): element is TextField {
	return (
		(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) &&
		element.matches(TEXT_FIELDS) &&
		!element.readOnly &&
		!element.disabled
	);
}

/** Where the text cursor is. An email field does not tell, so there it is always the end. */
function selection(field: TextField): [number, number] {
	const end = field.value.length;
	return [field.selectionStart ?? end, field.selectionEnd ?? end];
}

function replace(field: TextField, from: number, to: number, text: string, inputType: string) {
	const value = field.value.slice(0, from) + text + field.value.slice(to);
	if (field.maxLength >= 0 && value.length > field.maxLength && text) return;
	if (field.selectionStart === null) {
		// Past the property that some forms put in front of it, so they notice the change
		const type = field instanceof HTMLInputElement ? HTMLInputElement : HTMLTextAreaElement;
		Object.getOwnPropertyDescriptor(type.prototype, 'value')?.set?.call(field, value);
	} else {
		field.setRangeText(text, from, to, 'end');
	}
	field.dispatchEvent(new InputEvent('input', { bubbles: true, inputType, data: text || null }));
}

export function insert(field: TextField, text: string) {
	replace(field, ...selection(field), text, 'insertText');
}

export function erase(field: TextField) {
	const [from, to] = selection(field);
	if (to === 0) return;
	replace(field, from === to ? from - 1 : from, to, '', 'deleteContentBackward');
}

/** Changes the character before the text cursor. */
export function changeLast(field: TextField, change: (character: string) => string) {
	const [from, to] = selection(field);
	const last = field.value[from - 1];
	if (from !== to || !last) return;
	const changed = change(last);
	if (changed !== last) replace(field, from - 1, to, changed, 'insertText');
}

/** A new line in a long text. Elsewhere it does what Enter does there, or sends the form. */
export function enter(field: TextField) {
	const key = { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true };
	if (!field.dispatchEvent(new KeyboardEvent('keydown', key))) return;
	if (field instanceof HTMLTextAreaElement) insert(field, '\n');
	else field.form?.requestSubmit();
}
