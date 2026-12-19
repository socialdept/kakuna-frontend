# Introduction

kakuna-frontend is the starter kit for [kakuna](https://github.com/socialdept/kakuna-pds)'s sign-in, consent and
account pages. kakuna serves any frontend built to its
[frontend contract](https://github.com/socialdept/kakuna-pds/blob/main/docs/frontends/contract.md), and its image
ships this kit's build. Fork the kit to change how the pages look or what they say, or use it as a reference for a
frontend in another framework.

- The pages look and read like the reference PDS's own (`@atproto/oauth-provider-ui` 0.11.7), in the same seven
  languages.
- The account page adds kakuna's settings for emailed codes, authenticator apps, YubiKeys and backup codes.
- A link to sign up can fill in the form: `/account/sign-up?handle=alice.example.com&email=alice@example.com&inviteCode=...`.
  The handle goes on the longest of the PDS's handle domains it ends with, or on the first domain when it ends with
  none of them.
- A Playwright suite checks the pages against a running kakuna in light and dark mode, at phone and desktop widths.
- A conformance suite checks that any frontend, in any framework, covers every flow kakuna's pages have.

The kit is built with Vite, Svelte 5, Tailwind v4, bits-ui and `@lucide/svelte`.

## A first look

Build the kit and serve the build from an image based on kakuna's:

```dockerfile
FROM ghcr.io/socialdept/kakuna-pds
COPY dist /opt/my-frontend
ENV KAKUNA_FRONTEND=/opt/my-frontend
```

Rebuild on every change while kakuna runs in development mode:

```sh
bun run watch
```

Check a build against every flow kakuna's pages have:

```sh
KAKUNA_CONFORMANCE_DIST=dist bun run conformance
```

## Documentation

Start with [Installation](getting-started/installation.md), then [Developing](getting-started/developing.md). The docs
are grouped by area, and each group has an index of its own:

- **[Getting started](getting-started/README.md)**: [Installation](getting-started/installation.md),
  [Developing](getting-started/developing.md)
- **[Translations](translations.md)**: The catalogs for each language and how they are kept in step with the reference.
- **[Testing](testing/README.md)**: [End-to-end tests](testing/e2e.md), [Conformance suite](testing/conformance.md)
