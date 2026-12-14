# Conformance suite

Checks that a frontend covers every flow kakuna's pages have, before it is shipped. It runs any build against a
running kakuna, with the build swapped into kakuna's pages from the browser, so the server's settings stay as they
are. The server still writes each page, its hydration data and its content security policy.

Each flow is written once here. What differs between frontends, where the fields and buttons are, goes in a driver
the frontend's author writes. The suite checks the outcome itself: what the server answered, where the browser ended
up, and that the code the app gets back can be redeemed for a token. Every page also fails on a console error, a
content security policy violation, or an API call the server refused for a missing check (fetch metadata, referrer,
CSRF token).

## Running it

```sh
bun run conformance:build                                  # checks dist can be served at all
KAKUNA_CONFORMANCE_DIST=dist bun run conformance           # every flow, through drivers/starter-kit.ts
```

| Variable | Purpose |
| --- | --- |
| `KAKUNA_E2E_URL` | The kakuna to run against. Defaults to `https://kakuna.atmos.internal`. It must serve a built frontend (`KAKUNA_FRONTEND` other than `cocoon`), so the pages have a shell to swap into. |
| `KAKUNA_CONFORMANCE_DIST` | The build to check. Without it the suite checks the frontend the server serves. |
| `KAKUNA_CONFORMANCE_DRIVER` | The driver, a path relative to this folder. Defaults to `./drivers/starter-kit.ts`. |
| `KAKUNA_CONFORMANCE_ADMIN_PASSWORD` | The server's admin password. With it, each test deletes the account it created. |
| `KAKUNA_CONFORMANCE_INVITE` | An invite code with enough uses, when the server requires invites. Each test signs up a fresh account. |

Run it against a test server, never a production PDS: every test creates an account, and without the admin password
the accounts stay.

## Writing a driver

A driver implements `Driver` from `driver.ts`, one step per action. Each step starts on the page the flow is at and
resolves once its action is done:

```ts
import { defineDriver } from '../driver'

export default defineDriver({
	name: 'my frontend',
	accountSignIn: async (page, account) => {
		await page.getByLabel('Handle').fill(account.handle)
		await page.getByLabel('Password').fill(account.password)
		await page.getByRole('button', { name: 'Continue' }).click()
	},
	authorizeSignIn: async (page, account) => { /* ... */ },
	approve: (page) => page.getByRole('button', { name: 'Allow' }).click(),
	expectError: (page) => page.getByRole('alert').first().waitFor(),
})
```

Optional steps can be left out. The flows that need them are skipped and name the missing step, so the report shows
what the frontend does not cover yet.

## Flows

- The build: the manifest, the four page entries, and chunk paths kakuna can serve.
- Every page draws: the account, authorization, error and cookie error pages, with no errors.
- The account page: signing in, a wrong password shown to the person, signing out.
- The authorization page: signing in and allowing the app (the code is redeemed at the token endpoint), refusing the
  app, a wrong password.

Still to come: second factors (emailed codes, authenticator apps, YubiKeys, backup codes), sign-up, password reset,
and the account pages (email, handle, devices, apps, deactivation and deletion).
