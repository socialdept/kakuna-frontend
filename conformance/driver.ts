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

	/** After a step the server refused: resolve once the page shows the person an error. */
	expectError(page: Page): Promise<void>
}

/** Declares a driver with its types checked. */
export function defineDriver(driver: Driver): Driver {
	return driver
}
