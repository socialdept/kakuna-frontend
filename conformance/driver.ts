import type { Page } from '@playwright/test'

/** An account the suite created for one test, with a password and nothing else set up. */
export type Account = { did: string; handle: string; email: string; password: string }

/**
 * The steps that are specific to one frontend: where its fields and buttons are. A frontend's author writes one driver
 * and the suite runs every flow through it. Each step starts on the page the flow is at and resolves once its action
 * is done. The suite checks the outcome itself, from the server's answers and where the browser ends up, so a step
 * does not need to wait for the result.
 *
 * Steps marked optional can be left out. The flows that need them are reported as skipped, with the step named.
 */
export interface Driver {
	name: string

	/** On /account/sign-in: sign in with the account's handle and password. */
	accountSignIn(page: Page, account: Account): Promise<void>
	/** Signed in on an /account page: sign out of the account. */
	accountSignOut?(page: Page, account: Account): Promise<void>

	/** On /oauth/authorize with no one signed in on the device: sign in. The login hint names the account. */
	authorizeSignIn(page: Page, account: Account): Promise<void>
	/** On the consent view: allow the app. */
	approve(page: Page): Promise<void>
	/** On the consent view: refuse the app. */
	reject?(page: Page): Promise<void>

	/** On whichever page asked for a second factor after the password: enter the code and submit it. */
	enterCode?(page: Page, code: string): Promise<void>

	/** On /account/sign-up: create an account with this full handle, email address and password. */
	signUp?(page: Page, details: { handle: string; email: string; password: string }): Promise<void>
	/**
	 * On /account/reset-password: ask for a reset code for the account's email address, then set the new password with
	 * the code. code() waits for the email.
	 */
	resetPassword?(page: Page, account: Account, newPassword: string, code: () => Promise<string>): Promise<void>

	// The steps below start signed in, on the page the account page lands on after signing in.

	/** Confirm the account's email address. code() waits for the email. */
	verifyEmail?(page: Page, account: Account, code: () => Promise<string>): Promise<void>
	/** Change the email address to newEmail. The current address is confirmed, and code() waits for its security code. */
	updateEmail?(page: Page, account: Account, newEmail: string, code: () => Promise<string>): Promise<void>
	/** Change the handle to this full handle on one of the server's domains. */
	updateHandle?(page: Page, account: Account, handle: string): Promise<void>
	/** Turn on emailed sign-in codes. The email address is confirmed. */
	enableEmailCodes?(page: Page, account: Account): Promise<void>
	/** Add an authenticator app. totp(secret) gives the app's current code for the secret the page shows. */
	addAuthenticatorApp?(page: Page, account: Account, totp: (secret: string) => string): Promise<void>
	/**
	 * Add a YubiKey programmed with a secret key: aesKey is its 32 hexadecimal characters, and code() is the next code
	 * the key types.
	 */
	addYubiKey?(page: Page, account: Account, key: { aesKey: string; code: () => string }): Promise<void>
	/** Remove the account's one authenticator app, with this current code from it. */
	removeAuthenticatorApp?(page: Page, account: Account, code: string): Promise<void>
	/** Sign the account out on its other device, from the list of devices. */
	signOutOtherDevice?(page: Page, account: Account): Promise<void>
	/** Disconnect the one app the account has allowed. */
	revokeApp?(page: Page, account: Account): Promise<void>
	/** Deactivate the account. */
	deactivateAccount?(page: Page, account: Account): Promise<void>
	/** Delete the account. code() waits for the confirmation email. */
	deleteAccount?(page: Page, account: Account, code: () => Promise<string>): Promise<void>

	/** After a step the server refused: resolve once the page shows the person an error. */
	expectError(page: Page): Promise<void>
}

/** Declares a driver with its types checked. */
export function defineDriver(driver: Driver): Driver {
	return driver
}
