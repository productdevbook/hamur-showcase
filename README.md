# Hamur Showcase

A working demo of each Hamur feature, built with Hamur and React. Each page shows one part of Hamur with the demo, the code behind it and a link to the docs.

## Run it

```sh
bun install
bun run dev
```

Open `http://localhost:3000`. Bun 1.4.4 or newer is required. SQLite initializes from `server/db/migrations/` and keeps its data in `.data/db.sqlite`.

Under `hamur dev`, live handlers can stall ([#136](https://github.com/productdevbook/hamur/issues/136)), so the live data and presence demos may wait. A build runs every demo:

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

## Hamur issues this app works around

| Issue | Workaround |
| --- | --- |
| [#136](https://github.com/productdevbook/hamur/issues/136) Live handlers never answer under `hamur dev` | The live pages say when a stream stalls; a build works. |
| [#145](https://github.com/productdevbook/hamur/issues/145) `Serialized<T>` types an object with `name` and `message` as `Error` | A guestbook entry calls its message `text`. |
| [#146](https://github.com/productdevbook/hamur/issues/146) `DevOnly` shows its fallback in the browser under `hamur dev` | The demos do not use `DevOnly`. |
| [#149](https://github.com/productdevbook/hamur/issues/149) The dev JSX locator edits template literals | Code samples that hold components are indented; `Code` removes the indent. |
| [#152](https://github.com/productdevbook/hamur/issues/152) A string holding `process.env.NAME` fails the build | No code sample holds such a string. |

Anyone who opens the app can write to its guestbook, chat and shout box. Do not deploy it as-is where strangers can reach it.
