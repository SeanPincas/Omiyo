/** Checks that a Clerk key is set and was pasted in the right place. */
export function requiredKey(name: string, start: string) {
	return (value: string | undefined): string => {
		const key = value?.trim() ?? '';
		if (!key.startsWith(start)) {
			// Never show the value: it may be a secret pasted into the wrong line.
			const problem = key ? `must start with ${start}` : 'is missing';
			throw new Error(
				`${name} ${problem}. Copy it from the Clerk dashboard, under API keys, into the .env file`
			);
		}
		return key;
	};
}
