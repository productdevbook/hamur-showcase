import { Link, useRoute } from "@hamur/adapter-react"
import { useState } from "react"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, LinkList, Prose, Section } from "#app/components/feature-page.tsx"

type Ping = { id: number; status: number; headers: string; at: string }

function RateLimitDemo() {
  const [pings, setPings] = useState<Ping[]>([])
  async function ping() {
    const response = await fetch("/api/limited", { headers: { accept: "application/json" } })
    const headers = [...response.headers].filter(([name]) => /timing|rate|retry/i.test(name)).map(([name, value]) => `${name}: ${value}`).join("  ·  ")
    setPings((list) => [{ id: Date.now(), status: response.status, headers, at: new Date().toLocaleTimeString() }, ...list].slice(0, 6))
  }
  return <Demo className="grid gap-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">GET /api/limited allows 5 calls per 30 s.</p>
      <Button size="sm" variant="outline" onClick={() => void ping()}>Ping</Button>
    </div>
    {pings.length > 0 && <ol className="m-0 grid list-none gap-1 p-0 font-mono text-xs">
      {pings.map((item) => <li key={item.id} className="flex gap-3 animate-in fade-in">
        <span className={item.status === 200 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}>{item.status}</span>
        <span className="min-w-0 truncate text-muted-foreground">{item.headers || "—"}</span>
      </li>)}
    </ol>}
  </Demo>
}

export default function MiddlewareDemo() {
  const { query } = useRoute()
  return <FeaturePage slug="middleware">
    <Section title="Around a handler">
      <RateLimitDemo />
      <Prose><p>Two server middleware wrap the handler: one adds a <code>server-timing</code> header, the other answers 429 once the limit is reached.</p></Prose>
    </Section>
    <Section title="Before a page">
      {query.turnedAway === "1" && <p className="m-0 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm animate-in fade-in">The route middleware turned you away and sent you back here.</p>}
      <LinkList>
        <li><Link to="/features/middleware/guarded" className="font-medium underline-offset-4 hover:underline">Open the guarded page</Link><span className="font-mono text-xs text-muted-foreground">no key</span></li>
        <li><Link to="/features/middleware/guarded?key=open" className="font-medium underline-offset-4 hover:underline">Open it with the key</Link><span className="font-mono text-xs text-muted-foreground">?key=open</span></li>
      </LinkList>
    </Section>
    <Section title="How it works">
      <Code file="server/guards.ts">{`
export const timing = defineMiddleware({
  async server({ event, next }) {
    const started = performance.now()
    const result = await next()
    setHeader(event, "server-timing", \`handler;dur=\${performance.now() - started}\`)
    return result
  },
})
export const fivePer30s = defineMiddleware({ server: rateLimit({ limit: 5, window: 30 }) })

// server/middleware-demo.ts
export const limitedPing = defineHandler({ route: "/api/limited", method: "GET", middleware: [timing, fivePer30s], handler: () => ({ ok: true }) })`}</Code>
      <Code file="app/middleware/door.ts">{`
export default defineRouteMiddleware((to) => {
  if (to.query.key !== "open") return navigateTo("/features/middleware?turnedAway=1")
})

// app/pages/features/middleware/guarded.tsx
export const meta = { middleware: [door] } satisfies PageMeta`}</Code>
    </Section>
  </FeaturePage>
}
