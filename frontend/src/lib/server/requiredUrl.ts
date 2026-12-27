/** Checks a setting that must be a web address, and explains what to do if it is not. */
export function requiredUrl(name: string, example: string) {
	return (value: string | undefined): string => {
		if (!value) {
			throw new Error(
				`${name} is missing. Copy frontend/.env.example to frontend/.env, or set ${name}=${example}`
			);
		}
		if (!/^https?:\/\//.test(value) || !URL.canParse(value)) {
			throw new Error(`${name} must be a web address such as ${example}`);
		}
		return value.replace(/\/+$/, '');
	};
}
