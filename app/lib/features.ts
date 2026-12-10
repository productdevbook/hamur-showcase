/** Every feature the showcase demonstrates, in reading order. The index and each demo page read this list. */
export type Feature = { slug: string; title: string; summary: string; group: Group; docs: readonly string[] }
export type Group = "Routing" | "Data" | "Server" | "Realtime" | "Client" | "Tooling"

export const groups: Group[] = ["Routing", "Data", "Server", "Realtime", "Client", "Tooling"]

export const features = [
  { slug: "routing", group: "Routing", title: "File routes", summary: "A file is a route. Dynamic segments, query strings and typed links.", docs: ["routing"] },
  { slug: "layouts", group: "Routing", title: "Layouts", summary: "A layout wraps pages; a page can pick another one.", docs: ["routing"] },
  { slug: "navigation", group: "Routing", title: "Navigation", summary: "Loading bar, view transitions and a guard for unsaved changes.", docs: ["navigation"] },
  { slug: "states", group: "Routing", title: "Loading and errors", summary: "Pending screens, error boundaries and not-found pages per route.", docs: ["errors"] },
  { slug: "rendering", group: "Routing", title: "Rendering modes", summary: "Prerendered, cached and client-only pages from route rules.", docs: ["route-rules", "rendering-modes"] },
  { slug: "head", group: "Routing", title: "Head and SEO", summary: "Title and meta tags from any component, on the server and in the browser.", docs: ["head"] },
  { slug: "loaders", group: "Data", title: "Page loaders", summary: "A page's data loads beside it, before it renders.", docs: ["data"] },
  { slug: "async-data", group: "Data", title: "Async data", summary: "Read a handler or a URL from a component, with pending and refresh.", docs: ["data"] },
  { slug: "pagination", group: "Data", title: "Pagination", summary: "Cursor and offset pages from one query, with checked input.", docs: ["pagination"] },
  { slug: "markdown", group: "Data", title: "Markdown", summary: "Parse Markdown to a JSON tree and render it with components.", docs: ["markdown"] },
  { slug: "streaming", group: "Data", title: "Streaming and islands", summary: "Send the page first and stream slow parts in; hydrate only what needs it.", docs: ["islands-and-streaming"] },
  { slug: "handlers", group: "Server", title: "Typed handlers", summary: "Call a server function from the browser as a typed function.", docs: ["handlers"] },
  { slug: "api", group: "Server", title: "HTTP endpoints", summary: "The same handlers as plain HTTP routes for anyone to call.", docs: ["handlers", "server"] },
  { slug: "forms", group: "Server", title: "Forms", summary: "Validated forms that work before JavaScript loads.", docs: ["forms-and-login"] },
  { slug: "graphql", group: "Server", title: "GraphQL", summary: "A schema in SDL, typed resolvers, operations and subscriptions.", docs: ["graphql"] },
  { slug: "middleware", group: "Server", title: "Middleware", summary: "Code that runs around handlers: timing, headers, guards.", docs: ["handlers"] },
  { slug: "database", group: "Server", title: "Database", summary: "SQLite with migrations and parameterized queries.", docs: ["database"] },
  { slug: "storage", group: "Server", title: "Key-value storage", summary: "A small store for counters, flags and blobs, with drivers.", docs: ["storage-and-cache"] },
  { slug: "caching", group: "Server", title: "Caching", summary: "Cache a handler's answer and see when it was made.", docs: ["caching-and-isr", "storage-and-cache"] },
  { slug: "authorization", group: "Server", title: "Authorization", summary: "Cedar policies decide who may do what, before a handler runs.", docs: ["authorization"] },
  { slug: "sessions", group: "Server", title: "Cookies and sessions", summary: "Signed sessions and cookies, read on the server and in the browser.", docs: ["sessions-and-security"] },
  { slug: "events", group: "Server", title: "App events", summary: "Emit a typed event; listeners react now or from a queue.", docs: ["events"] },
  { slug: "locks", group: "Server", title: "Locks", summary: "Let one caller at a time run a piece of code.", docs: ["locks"] },
  { slug: "signed-urls", group: "Server", title: "Signed URLs", summary: "Links that expire and cannot be edited.", docs: ["signed-urls"] },
  { slug: "tasks", group: "Server", title: "Background tasks", summary: "Typed tasks you can run on demand or on a schedule.", docs: ["tasks"] },
  { slug: "live", group: "Realtime", title: "Live data", summary: "A handler that keeps sending values; every reader follows them.", docs: ["realtime"] },
  { slug: "websockets", group: "Realtime", title: "WebSockets", summary: "A socket route with topics, and a client that reconnects.", docs: ["realtime", "broadcasting"] },
  { slug: "presence", group: "Realtime", title: "Presence", summary: "Who is here now, across tabs and browsers.", docs: ["broadcasting"] },
  { slug: "streams", group: "Realtime", title: "Event streams", summary: "Server-sent events from a plain route, read with $fetch.stream.", docs: ["realtime", "server"] },
  { slug: "synced-state", group: "Realtime", title: "Synced state", summary: "One value shared by every open tab.", docs: ["realtime"] },
  { slug: "state", group: "Client", title: "App state", summary: "SSR-safe state, cookies, online status and relative time.", docs: ["state"] },
  { slug: "optimistic", group: "Client", title: "Optimistic UI", summary: "Show the result before the server answers; roll back on failure.", docs: ["forms-and-login"] },
  { slug: "observability", group: "Tooling", title: "Logs and tracing", summary: "Structured logs and trace ids for every request.", docs: ["observability"] },
  { slug: "testing", group: "Tooling", title: "Testing", summary: "Boot the app in a test and request it.", docs: ["testing"] },
  { slug: "devtools", group: "Tooling", title: "DevTools and MCP", summary: "A dev panel and an endpoint your editor's agent can ask.", docs: ["devtools", "mcp"] },
] as const satisfies readonly Feature[]

/** The slug of a feature; `/features/<slug>` is a page for each one, so links to it are typed. */
export type FeatureSlug = (typeof features)[number]["slug"]

/** First-party modules; the ones this app installs have a demo above. */
export const modules: { name: string; summary: string; used?: string }[] = [
  { name: "db", summary: "SQL database and migrations", used: "database" },
  { name: "tailwind", summary: "Tailwind CSS 4 through Oxide, without PostCSS", used: "routing" },
  { name: "devtools", summary: "Dev panel with tabs from modules", used: "devtools" },
  { name: "auth", summary: "Sessions, providers and guards" },
  { name: "blob", summary: "File storage with drivers" },
  { name: "content", summary: "Markdown and data collections" },
  { name: "css", summary: "CSS compilers and preprocessors" },
  { name: "fonts", summary: "Font providers and preloading" },
  { name: "i18n", summary: "Routing and messages for every library" },
  { name: "icon", summary: "Icon collections as components" },
  { name: "image", summary: "Image optimisation and responsive images" },
  { name: "mail", summary: "Mail with MIME, transports and an outbox" },
  { name: "notifications", summary: "Notifications by mail and webhook" },
  { name: "og-image", summary: "Open Graph images from a page" },
  { name: "pwa", summary: "Web app manifest and service worker" },
  { name: "scripts", summary: "Third-party scripts with a loading policy" },
  { name: "seo", summary: "Meta tags, sitemap and robots" },
  { name: "test-utils", summary: "Helpers to test a Hamur app" },
  { name: "vite-compat", summary: "Run Vite plugins in a Hamur build" },
  { name: "alpine", summary: "Alpine.js for html apps" },
]

export const docsUrl = (slug: string) => `https://server.hamur.dev/${slug}`
export const featureBySlug = (slug: FeatureSlug): Feature => features.find((feature) => feature.slug === slug)!
