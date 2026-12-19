# Translations

The catalogs are in `src/locales`, one folder per language. Each language has up to three catalogs in the PO format
the reference PDS UI uses.

- `messages.po` is a copy of the reference's catalog from `@atproto/oauth-provider-ui` 0.11.7
  (`packages/oauth/oauth-provider-ui/src/locales` in bluesky-social/atproto), MIT and Apache-2.0,
  Copyright (c) 2022-2026 Bluesky Social PBC, and Contributors. It is not edited here. A newer reference
  release replaces it whole.
- `fills.po` translates the entries the reference's catalog for that language leaves empty, with the same
  `msgctxt` and `msgid`. It is loaded over `messages.po`, so a newer reference release that translates an entry
  makes its fill unused, and `i18n:extract` removes it.
- `kakuna.po` holds the strings only kakuna's pages show, such as the authenticator app and YubiKey settings.

Messages are found by a hash of their English text, as Lingui does, so a page that shows the reference's
English text exactly gets the reference's translation. `t('Sign in')` in a component looks up `msgid "Sign in"`.

`bun run i18n:extract` adds new kakuna messages and reference gaps to the catalogs. `bun run i18n:check` fails when a
kakuna message or a reference gap has no translation in some language, or when a context matches no reference entry.
