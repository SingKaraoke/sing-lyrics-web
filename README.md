# web/

The public website: a React + TypeScript + Tailwind CSS single-page app (built
with Vite), calling `services/lyrics-api`'s read-only endpoints directly from
the browser. Two client-side routes: a search-with-autocomplete page and a
public API reference page.

```
src/
  main.tsx              app entry point, mounts the router
  App.tsx                route table (/, /api-docs)
  lib/api.ts             fetch helpers for lyrics-api (search, lyrics lookup)
  components/            Nav, Footer, AnnouncementBar, GridHero, SearchBox,
                          ResultCard, CodeBlock, ParamTable, Endpoint, Layout
  pages/
    SearchPage.tsx        search + download page
    ApiDocsPage.tsx       public API reference (GET /v1/search, /v1/tracks/{isrc}, /v1/tracks/{isrc}/lyrics)
public/
  config.js               sets window.SING_LYRICS_API_BASE - the only thing to
                           change per environment. Served as-is (not bundled),
                           so it can be edited after `npm run build` too.
```

## Run locally

```bash
npm install
npm run dev
```

Then open the printed local URL - make sure `services/lyrics-api` is running and
reachable at the URL set in `public/config.js` (defaults to `http://localhost:8080`).
`lyrics-api` already sends permissive CORS headers on its GET endpoints for
exactly this use case.

## Build

```bash
npm run build
```

Outputs a static site to `dist/`.

## Deploy

`Dockerfile` (repo root) builds the app with Node and serves the static output
with nginx (`nginx.conf` adds the SPA fallback so `/api-docs` works on a direct
page load/refresh). A `docker.yml` GitHub Actions workflow builds and pushes
`ghcr.io/singkaraoke/sing-lyrics-web` on every push to `main` (tag `latest`) and
on version tags. This repo also includes a `railway.json` for one-click Railway
deploys (Dockerfile builder). Any static host works too (Cloudflare Pages is a
natural fit - point it at this repo, build command `npm run build`, output
directory `dist`). Before deploying, edit `public/config.js` to point
`SING_LYRICS_API_BASE` at the real, publicly reachable `lyrics-api` URL.
