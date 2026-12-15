# kakuna-frontend

The starter kit for kakuna's sign-in, consent and account pages.

kakuna-frontend holds the pages [kakuna](https://github.com/socialdept/kakuna-pds) shows for signing in, allowing an
app and managing an account. They look and read like the reference PDS's own pages, in the same seven languages, and
add kakuna's settings for authenticator apps, YubiKeys and backup codes. Fork the kit to change how the pages look or
what they say. To learn all about it, head over to [the documentation](https://socialde.pt/docs/kakuna-frontend).

Here are a few short examples of what you can do.

Build the pages into `dist`:

```sh
bun install
bun run build
```

Serve the build from an image based on kakuna's:

```dockerfile
FROM ghcr.io/socialdept/kakuna-pds
COPY dist /opt/my-frontend
ENV KAKUNA_FRONTEND=/opt/my-frontend
```

Build kakuna's own image from a local checkout of the kit:

```sh
docker build -f kakuna.Dockerfile --build-context frontend-src=../kakuna-frontend .
```

Check a build against every flow kakuna's pages have:

```sh
KAKUNA_CONFORMANCE_DIST=dist bun run conformance
```

## Documentation

You'll find the documentation on [https://socialde.pt/docs/kakuna-frontend](https://socialde.pt/docs/kakuna-frontend).

Find yourself stuck using the kit? Found a bug? Do you have general questions or suggestions for improving it? Feel free to [create an issue on GitHub](https://github.com/socialdept/kakuna-frontend/issues).

## Testing

The suites run against a live kakuna. See [Testing](docs/testing/README.md) for the settings.

```sh
bun run check
bun run i18n:check
bun run e2e
bun run conformance
```

## License

MIT. The pages are ported from `@atproto/oauth-provider-ui`, whose license is in
[LICENSE-oauth-provider-ui.txt](LICENSE-oauth-provider-ui.txt).
