# Developing

```sh
bun install
bun run watch      # vite build --watch into dist
bun run check      # svelte-check
```

With `KAKUNA_DEV_MODE` on and `KAKUNA_FRONTEND` pointing at a folder holding `dist`, kakuna reads each new build on
the next page load.

## Layout

| Path | What it holds |
| --- | --- |
| `src/*-page.ts` | The four page entries kakuna loads: `authorization-page`, `account-page`, `error-page` and `cookie-error-page`. |
| `src/pages`, `src/routes` | The pages and their views. |
| `src/lib/api.ts`, `json-client.ts`, `kakuna-two-factor.ts` | The client for the reference's API and kakuna's `garden.kakuna.account.*` calls. |
| `src/lib/hydration.ts`, `authorize-data.ts` | Read the data kakuna puts on the page. |
| `src/lib/i18n.svelte.ts` | The translation runtime. The catalogs are described in [Translations](../translations.md). |

What each page receives from kakuna and which calls it can make is in kakuna's
[frontend contract](https://github.com/socialdept/kakuna-pds/blob/main/docs/frontends/contract.md).
