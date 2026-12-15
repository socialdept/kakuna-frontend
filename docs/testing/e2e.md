# End-to-end tests

The Playwright suite in `e2e/` runs against a live kakuna, `https://kakuna.atmos.internal` by default, in light and
dark mode at phone and desktop widths. `KAKUNA_E2E_URL` points it at another server.

```sh
bun run e2e
bun run i18n:check   # fails on any message without a translation
```
