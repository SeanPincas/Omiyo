type Person = {
	fullName?: string | null;
	username?: string | null;
	primaryEmailAddress?: { emailAddress: string } | null;
};

/** The name to show for someone. People who signed up with only an email have no name yet. */
export function nameOf({ fullName, username, primaryEmailAddress }: Person): string {
	return (
		fullName?.trim() ||
		username ||
		primaryEmailAddress?.emailAddress.split('@')[0] ||
		'Your journal'
	);
}
