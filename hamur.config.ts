import { defineConfig } from "hamur"
import devtools from "@hamur/devtools"
import db from "@hamur/db"
import tailwind from "@hamur/tailwind"

export default defineConfig({
  framework: "react",
  modules: [devtools, db, tailwind],
  db: { migrate: "start" },
  app: {
    head: { titleTemplate: "%s · Hamur Showcase" },
    navigation: { pendingMs: 400 },
  },
  server: {
    syncedState: true,
    openapi: { info: { title: "Hamur Showcase API", version: "1.0.0" }, ui: "scalar" },
    cache: { statusHeader: true },
    graphql: { limits: { depth: 6, cost: 500 } },
  },
  devServer: { tasks: true },
  scheduledTasks: { "*/1 * * * *": "heartbeat" },
  routeRules: {
    "/features": { redirect: { to: "/", status: 308 } },
    "/features/rendering/prerendered": { prerender: true },
    "/features/rendering/swr": { swr: 10 },
    "/features/rendering/isr": { isr: 30 },
    "/features/rendering/spa": { ssr: false },
  },
})
