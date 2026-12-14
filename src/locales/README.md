# Translations

Each language has two catalogs in the PO format the reference PDS UI uses.

- `messages.po` is a copy of the reference's catalog from `@atproto/oauth-provider-ui` 0.11.3
  (`packages/oauth/oauth-provider-ui/src/locales` in bluesky-social/atproto), MIT and Apache-2.0,
  Copyright (c) 2022-2026 Bluesky Social PBC, and Contributors. It is not edited here. A newer reference
  release replaces it whole.
- `kakuna.po` holds the strings only kakuna's pages show, such as the authenticator app and YubiKey settings.

Messages are found by a hash of their English text, as Lingui does, so a page that shows the reference's
English text exactly gets the reference's translation. `t('Sign in')` in a component looks up `msgid "Sign in"`.

`bun run i18n:check` lists every message a component uses that no catalog has, and every kakuna message a
language has not translated.
