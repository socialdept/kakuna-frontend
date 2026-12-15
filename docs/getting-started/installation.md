# Installation

kakuna's image ships this kit's build, at the tag `FRONTEND_VERSION` names in `kakuna.Dockerfile`. It is served with
`KAKUNA_FRONTEND=kakuna`. A fork is served from its own build.

## Installing

Clone the kit and build it into `dist`:

```sh
bun install
bun run build
```

## Serving a fork

Put `dist` in an image built from kakuna's, and point `KAKUNA_FRONTEND` at it:

```dockerfile
FROM ghcr.io/socialdept/kakuna-pds
COPY dist /opt/my-frontend
ENV KAKUNA_FRONTEND=/opt/my-frontend
```

Or build kakuna's own image from a local checkout of the kit, run from kakuna's folder:

```sh
docker build -f kakuna.Dockerfile --build-context frontend-src=../kakuna-frontend .
```

How kakuna chooses between its frontends is in
[Choosing a frontend](https://github.com/socialdept/kakuna-pds/blob/main/docs/frontends/choosing.md).
