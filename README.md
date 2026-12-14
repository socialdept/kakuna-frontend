# kakuna-frontend

The starter kit for [kakuna](https://github.com/socialdept/kakuna-pds)'s sign-in, consent and account pages. It
looks and reads like the reference PDS's own pages (`@atproto/oauth-provider-ui` 0.11.3), in the same seven
languages, and adds kakuna's authenticator app, YubiKey and backup code settings.

kakuna serves any frontend built to its [frontend contract](https://github.com/socialdept/kakuna-pds/blob/main/docs/frontends/contract.md).
This kit is one of them. Fork it to change how the pages look or what they say, or use it as a reference for a
frontend in another framework.

Built with Vite, Svelte 5, Tailwind v4, bits-ui and `@lucide/svelte`.

## Using it with kakuna

The kakuna image ships this kit's build at the tag its Dockerfile names. To serve a fork, build it and put `dist`
in an image built from kakuna's:

```dockerfile
FROM kakuna
COPY dist /opt/my-frontend
ENV KAKUNA_FRONTEND=/opt/my-frontend
```

Or build kakuna's own image from a local checkout of the kit:

```sh
docker build -f kakuna.Dockerfile --build-context frontend-src=../kakuna-frontend .
```

## Developing

```sh
bun install
bun run watch      # vite build --watch into dist
bun run check      # svelte-check
```

With `KAKUNA_DEV_MODE` on and `KAKUNA_FRONTEND` pointing at a folder holding `dist`, kakuna reads each new build on
the next page load.

## Layout

- `src/*-page.ts`: the four page entries kakuna loads (`authorization-page`, `account-page`, `error-page`,
  `cookie-error-page`).
- `src/pages` and `src/routes`: the pages and their views.
- `src/lib/api.ts`, `json-client.ts` and `kakuna-two-factor.ts`: the client for the reference's API and kakuna's
  `garden.kakuna.account.*` calls. `hydration.ts` and `authorize-data.ts` read the data kakuna puts on the page.
- `src/lib/i18n.svelte.ts`: the translation runtime. The catalogs and how they are kept are described in
  [src/locales/README.md](src/locales/README.md).

## Testing

The Playwright suite runs against a live kakuna, `https://kakuna.atmos.internal` by default, in light and dark mode
at phone and desktop widths. `KAKUNA_E2E_URL` points it elsewhere.

```sh
bun run e2e
bun run i18n:check   # fails on any message without a translation
```

`conformance/` is the suite any frontend can run to check it covers every flow kakuna's pages have, with a driver for
its own fields and buttons. See [conformance/README.md](conformance/README.md).

## License

MIT. The pages are ported from `@atproto/oauth-provider-ui`, whose license is in
[LICENSE-oauth-provider-ui.txt](LICENSE-oauth-provider-ui.txt).
