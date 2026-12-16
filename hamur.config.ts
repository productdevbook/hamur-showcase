import { defineConfig } from "hamur"
import devtools from "@hamur/devtools"
import db from "@hamur/db"
import tailwind from "@hamur/tailwind"
import auth from "@hamur/auth"
import blob from "@hamur/blob"
import content from "@hamur/content"
import css from "@hamur/css"
import fonts from "@hamur/fonts"
import i18n from "@hamur/i18n"
import icon from "@hamur/icon"
import image from "@hamur/image"
import mail from "@hamur/mail"
import notifications from "@hamur/notifications"
import ogImage from "@hamur/og-image"
import pwa from "@hamur/pwa"
import scripts from "@hamur/scripts"
import seo from "@hamur/seo"
import { fromVite } from "@hamur/vite-compat"
import { buildInfo } from "./vite-plugins.ts"

export default defineConfig(({ mode }) => ({
  framework: "react",
  use: [
    devtools(),
    db({ migrate: "start" }),
    tailwind(),
    auth({ redirect: { login: "/features/auth", home: "/features/auth" } }),
    blob(),
    content(),
    css(),
    fonts({ families: [{ name: "Lora", provider: "npm", weights: [400, 700], subsets: ["latin"] }] }),
    i18n({
      locales: ["en", { code: "tr", language: "tr-TR", name: "Türkçe" }, { code: "fr", language: "fr-FR", name: "Français" }],
      defaultLocale: "en",
      strategy: "prefix_except_default",
      detect: { redirect: false },
    }),
    icon({ customCollections: [{ prefix: "bread", dir: "app/assets/icons" }] }),
    image(),
    mail({ from: "Hamur Showcase <hello@showcase.test>", ...(mode === "production" ? { transport: { type: "outbox" } } : {}) }),
    notifications(),
    ogImage(),
    pwa(),
    scripts(),
    seo(),
    fromVite(buildInfo),
  ],
  site: { url: "http://localhost:3000" },
  app: {
    head: { titleTemplate: "%s · Hamur Showcase" },
    navigation: { pendingMs: 400 },
    manifest: { name: "Hamur Showcase", short_name: "Hamur", theme_color: "#0a0a0a", background_color: "#ffffff" },
  },
  server: {
    syncedState: true,
    openapi: { info: { title: "Hamur Showcase API", version: "1.0.0" }, ui: "scalar" },
    cache: { statusHeader: true },
    graphql: { limits: { depth: 6, cost: 500 } },
  },
  // Typegen types the module sources while imports resolve to their dist types (hamur#229): map them to one copy, so augmentations (mail templates, auth User, notifications) apply.
  typescript: { tsConfig: { paths: {
    "@hamur/auth": ["../node_modules/@hamur/auth/src/index.ts"],
    "@hamur/auth/server": ["../node_modules/@hamur/auth/src/server/index.ts"],
    "@hamur/auth/middleware": ["../node_modules/@hamur/auth/src/middleware.ts"],
    "@hamur/auth/route-middleware": ["../node_modules/@hamur/auth/src/route-middleware.ts"],
    "@hamur/auth/react": ["../node_modules/@hamur/auth/src/adapters/react.ts"],
    "@hamur/mail": ["../node_modules/@hamur/mail/src/index.ts"],
    "@hamur/mail/server": ["../node_modules/@hamur/mail/src/server/index.ts"],
    "@hamur/mail/test": ["../node_modules/@hamur/mail/src/test.ts"],
    "@hamur/notifications": ["../node_modules/@hamur/notifications/src/index.ts"],
    "@hamur/notifications/server": ["../node_modules/@hamur/notifications/src/server/index.ts"],
    "@hamur/notifications/test": ["../node_modules/@hamur/notifications/src/test.ts"],
  } } },
  devServer: { tasks: true },
  scheduledTasks: { "*/1 * * * *": "heartbeat" },
  routeRules: {
    "/features": { redirect: { to: "/", status: 308 } },
    "/features/rendering/prerendered": { prerender: true },
    "/features/rendering/swr": { swr: 10 },
    "/features/rendering/isr": { isr: 30 },
    "/features/rendering/spa": { ssr: false },
  },
}))
