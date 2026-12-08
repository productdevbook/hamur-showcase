import { useEffect, useState } from "react"
import { cn } from "cn"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

type Sample = { label: string; method: "GET" | "PATCH" | "POST"; url: string; body?: unknown }

const samples: Sample[] = [
  { label: "A GET route with a query", method: "GET", url: "/api/forecast?city=Ankara" },
  { label: "PATCH with a path parameter and a body", method: "PATCH", url: "/api/planets/mars", body: { name: "The red planet" } },
  { label: "PATCH that fails validation", method: "PATCH", url: "/api/planets/mars", body: { name: "" } },
  { label: "A JSON-RPC call", method: "POST", url: "/api/rpc", body: { jsonrpc: "2.0", id: 1, method: "add", params: { a: 2, b: 40 } } },
  { label: "A raw text answer", method: "GET", url: "/robots-demo.txt" },
  { label: "The OpenAPI document", method: "GET", url: "/_hamur/openapi.json" },
]

type Result = { status: number; type: string; ms: number; body: string }

function RequestRunner() {
  const [index, setIndex] = useState(0)
  const [result, setResult] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const [origin, setOrigin] = useState("http://localhost:3000")
  useEffect(() => setOrigin(location.origin), [])
  const sample = samples[index]!
  async function send() {
    setBusy(true)
    const started = performance.now()
    try {
      const response = await fetch(sample.url, {
        method: sample.method,
        headers: sample.body === undefined ? { accept: "application/json" } : { accept: "application/json", "content-type": "application/json" },
        body: sample.body === undefined ? undefined : JSON.stringify(sample.body),
      })
      const text = await response.text()
      let body = text
      try { body = JSON.stringify(JSON.parse(text), null, 2) } catch { }
      setResult({ status: response.status, type: response.headers.get("content-type") ?? "", ms: Math.round(performance.now() - started), body: body.length > 1400 ? `${body.slice(0, 1400)}\n…` : body })
    } finally { setBusy(false) }
  }
  const curl = `curl -X ${sample.method} '${origin}${sample.url}'${sample.body === undefined ? "" : ` -H 'content-type: application/json' -d '${JSON.stringify(sample.body)}'`}`
  return <Demo className="grid gap-4 p-0">
    <ul className="m-0 grid grid-cols-1 list-none divide-y border-b p-0 text-sm">
      {samples.map((item, position) => <li key={item.label}>
        <button type="button" onClick={() => { setIndex(position); setResult(null) }} className={cn("flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-muted/50", position === index && "bg-muted/60")}>
          <span className="w-12 shrink-0 font-mono text-xs text-muted-foreground">{item.method}</span>
          <span className="min-w-0 flex-1 truncate">{item.label}</span>
          <span className="hidden truncate font-mono text-xs text-muted-foreground sm:block">{item.url}</span>
        </button>
      </li>)}
    </ul>
    <div className="grid grid-cols-1 gap-3 px-4 pb-4">
      <div className="flex items-start justify-between gap-3">
        <code className="min-w-0 pt-1.5 font-mono text-xs leading-5 wrap-break-word text-muted-foreground">{curl}</code>
        <Button size="sm" disabled={busy} onClick={() => void send()}>Send</Button>
      </div>
      {result && <div className="grid grid-cols-1 gap-2 animate-in fade-in">
        <p className="m-0 flex flex-wrap gap-x-4 font-mono text-xs"><span className={result.status < 400 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}>{result.status}</span><span className="text-muted-foreground">{result.type}</span><span className="text-muted-foreground">{result.ms} ms</span></p>
        <pre className="m-0 max-h-72 overflow-auto rounded-lg bg-muted/60 p-3 font-mono text-xs leading-relaxed">{result.body}</pre>
      </div>}
    </div>
  </Demo>
}

export default function ApiDemo() {
  return <FeaturePage slug="api">
    <Section title="Try it">
      <RequestRunner />
      <Prose><p>Every handler with a <code>route</code> is listed in the OpenAPI document. The reference UI is at <a href="/_hamur/api-docs" className="text-foreground underline underline-offset-4">/_hamur/api-docs</a>.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/catalog.ts">{`
export const getForecast = defineHandler({
  route: "/api/forecast",
  method: "GET",
  input: z.object({ city: z.string().min(1) }),   // read from the query
  handler: ({ city }) => forecastFor(city),
})`}</Code>
      <Code file="server/lab.ts">{`
export const renamePlanet = defineHandler({
  route: "/api/planets/:id", method: "PATCH", status: 200,
  input: z.object({ id: z.string(), name: z.string().min(1) }),   // :id from the path, name from the body
  handler: ({ id, name }) => ({ id, name }),
})

export const rpc = defineHandler({ route: "/api/rpc", jsonRpc: { methods: { add, echo } } })

export const robotsDemo = defineHandler({
  route: "/robots-demo.txt", method: "GET", raw: true,
  handler(_, { event }) { setHeader(event, "content-type", "text/plain"); return "User-agent: *" },
})`}</Code>
      <Code file="hamur.config.ts">{`
server: { openapi: { info: { title: "Hamur Showcase API", version: "1.0.0" }, ui: "scalar" } }`}</Code>
    </Section>
  </FeaturePage>
}
