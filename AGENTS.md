# hamur-showcase

<!-- hamur:begin -->

## Hamur

This app runs on Hamur with React (`@hamur/adapter-react`).

- Read `node_modules/hamur/docs/agents/hamur.md` first, then the page of your topic in `node_modules/hamur/docs/`. They match the installed version.
- Pages are `app/pages/`, layouts `app/layouts/`, a page's data is its `x.load.ts`, server code is `server/` as `defineHandler`. `app/` holds no server code.
- Import every name where you use it, from `hamur/app`, `hamur/server`, `@hamur/adapter-react`, a module or a relative path. There are no auto-imports.
- `.hamur/` and `.output/` are generated: never edit them. Config is `hamur.config.ts`.
- Check a change with `bun run typecheck`.
- While `hamur dev` runs, `.hamur/dev.lock` has its `mcp` URL: call `get_errors` after an edit and `get_routes` or `get_page` before guessing a route.

<!-- hamur:end -->
