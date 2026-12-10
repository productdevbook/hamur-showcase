# Hamur Showcase

A working demo of each Hamur feature, built with Hamur and React. Each page shows one part of Hamur with the demo, the code behind it and a link to the docs.

## Run it

```sh
bun install
bun run dev
```

Open `http://localhost:3000`. Bun 1.4.4 or newer is required. SQLite initializes from `server/db/migrations/` and keeps its data in `.data/db.sqlite`.

To run a production build:

```sh
bun run build
bun run preview
```

## What it shows

| Group | Pages |
| --- | --- |
| Routing | File routes, layouts, navigation, loading and errors, rendering modes, head and SEO |
| Data | Page loaders, async data, streaming and islands |
| Server | Typed handlers, HTTP endpoints, forms, middleware, database, key-value storage, caching, cookies and sessions, background tasks |
| Realtime | Live data, WebSockets, presence, event streams, synced state |
| Client | App state, optimistic UI |
| Tooling | Logs and tracing, testing, DevTools and MCP |

The home page also lists the first-party modules. The OpenAPI document is at `/_hamur/openapi.json` and its reference UI at `/_hamur/api-docs`.

## Check it

```sh
bun run typecheck
bun test
```

## Known Hamur issues

- [#218](https://github.com/productdevbook/hamur/issues/218): leaving a WebSocket page logs an `InvalidAccessError` in the browser. The demos still work.

Anyone who opens the app can write to its guestbook, chat and shout box. Do not deploy it as-is where strangers can reach it.
