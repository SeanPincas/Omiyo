// Logging in and registering share the address /signin. This cookie remembers that the register tab
// is open, so a refresh halfway, such as while waiting for the code, comes back to it.

export const REGISTER_COOKIE = 'register-tab';
const ONE_HOUR = 3600;

export function rememberRegister(open: boolean) {
	document.cookie = `${REGISTER_COOKIE}=1; path=/signin; samesite=lax; max-age=${open ? ONE_HOUR : 0}`;
}
