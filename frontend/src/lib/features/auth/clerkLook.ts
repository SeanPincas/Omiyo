// Dresses Clerk's sign-in form in Omiyo's own styles. Clerk builds the form and keeps passwords
// safe. Here we only tell it which of our classes each part gets. The rest is in styles/clerk.scss.

export const clerkLook = {
	// Clerk's own styles go in a layer, so ours always win
	cssLayerName: 'clerk',
	options: {
		elevation: 'flush',
		logoPlacement: 'none',
		// Three large buttons would push the form off short windows
		socialButtonsVariant: 'iconButton',
		// The keyboard would cover the page on phones
		autoFocus: false
	},
	variables: {
		colorPrimary: 'var(--color-sun-red)',
		colorDanger: 'var(--color-sun-red-dark)',
		colorForeground: 'var(--color-ink)',
		colorMutedForeground: 'var(--color-faded-ink)',
		colorBackground: 'var(--color-practice-paper)',
		borderRadius: '8px',
		fontFamily: 'var(--font-english)',
		fontSize: '15px'
	},
	elements: {
		rootBox: 'clerk-form',
		formButtonPrimary: 'button button-main',
		socialButtonsIconButton: 'button button-secondary',
		// The one that was used last time is a wide button above the others
		socialButtonsBlockButton: 'button button-secondary',
		lastAuthenticationStrategyBadge: 'last-used',
		alternativeMethodsBlockButton: 'button button-secondary',
		formFieldLabel: 'field-label',
		formFieldInput: 'field-box',
		formFieldErrorText: 'field-error'
	}
} as const;
