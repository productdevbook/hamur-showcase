import { $graphql, type GraphQLResponse, type TypedDocument } from "hamur/app"
import { useEffect, useRef, useState } from "react"
import { BreadsFrom, Proof } from "#hamur/graphql-operations"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

type Breads = typeof BreadsFrom extends TypedDocument<infer Data, unknown> ? Data : never

function TypedOperation() {
  const [origin, setOrigin] = useState("")
  const [data, setData] = useState<Breads | null>(null)
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    void $graphql(BreadsFrom, { origin: origin || null }).then(({ data, errors }) => {
      if (!active) return
      setError(errors?.[0]?.message ?? "")
      if (data) setData(data)
    })
    return () => { active = false }
  }, [origin])
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Country">
      {["", ...(data?.origins ?? [])].map((name) => <Button key={name || "all"} size="sm" variant={origin === name ? "default" : "outline"} className="h-7 px-2.5 text-xs" onClick={() => setOrigin(name)}>{name || "All"}</Button>)}
    </div>
    <ul className="m-0 grid list-none gap-1 p-0 text-sm" aria-live="polite">
      {data?.breads.map((bread) => <li key={bread.id} className="flex items-baseline justify-between gap-3 animate-in fade-in"><span>{bread.name}</span><span className="font-mono text-xs text-muted-foreground tabular-nums">{bread.hydration}%</span></li>)}
    </ul>
    {error && <p className="m-0 text-sm text-destructive">{error}</p>}
  </Demo>
}

const sample = `{
  bread(id: 1) {
    name
    origin
    neighbours { name }
  }
}`

function Playground() {
  const [query, setQuery] = useState(sample)
  const [answer, setAnswer] = useState("")
  const [status, setStatus] = useState<number | null>(null)
  const [busy, setBusy] = useState(false)
  async function run() {
    setBusy(true)
    try {
      const response = await fetch("/api/graphql", { method: "POST", headers: { "content-type": "application/json", accept: "application/graphql-response+json" }, body: JSON.stringify({ query }) })
      setStatus(response.status)
      setAnswer(JSON.stringify(await response.json(), null, 2))
    } finally { setBusy(false) }
  }
  return <Demo className="grid gap-3">
    <textarea aria-label="GraphQL query" value={query} onChange={(event) => setQuery(event.target.value)} rows={7} spellCheck={false} className="w-full resize-y rounded-md border bg-transparent px-3 py-2 font-mono text-xs leading-5 outline-none focus-visible:ring-2 focus-visible:ring-ring/50" />
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap gap-1.5">
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setQuery(sample)}>Nested</Button>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setQuery("{ bread(id: 1) { nmae } }")}>Typo</Button>
        <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setQuery("{ breads { neighbours { neighbours { neighbours { neighbours { neighbours { name } } } } } } }")}>Too deep</Button>
      </div>
      <Button size="sm" variant="outline" disabled={busy} onClick={() => void run()}>{busy ? "Running…" : "Run"}</Button>
    </div>
    {answer && <div className="grid gap-1 animate-in fade-in">
      <p className="m-0 font-mono text-xs text-muted-foreground">HTTP {status}</p>
      <pre className="m-0 max-h-72 overflow-auto rounded-md bg-muted/60 p-3 font-mono text-xs leading-5" data-testid="graphql-answer">{answer}</pre>
    </div>}
  </Demo>
}

function Subscription() {
  const [ticks, setTicks] = useState<{ left: number; done: boolean }[]>([])
  const [open, setOpen] = useState(false)
  const source = useRef<EventSource | null>(null)
  useEffect(() => () => source.current?.close(), [])
  function start() {
    source.current?.close()
    setTicks([])
    setOpen(true)
    const params = new URLSearchParams({ documentId: Proof.documentId, variables: JSON.stringify({ minutes: 5 }) })
    const events = new EventSource(`/api/graphql?${params}`)
    source.current = events
    events.addEventListener("next", (event) => {
      const { data }: GraphQLResponse<{ proof: { left: number; done: boolean } }> = JSON.parse((event as MessageEvent).data)
      if (data) setTicks((list) => [...list, data.proof])
    })
    events.addEventListener("complete", () => { events.close(); setOpen(false) })
  }
  const last = ticks.at(-1)
  return <Demo className="grid gap-3">
    <div className="flex items-center justify-between gap-3">
      <p className="m-0 font-mono text-3xl font-semibold tracking-tight tabular-nums">{last ? (last.done ? "Ready" : `${last.left} min`) : "5 min"}</p>
      <Button size="sm" variant="outline" disabled={open} onClick={start}>{open ? "Proofing…" : "Proof the dough"}</Button>
    </div>
    <ol className="m-0 grid list-none gap-1 p-0 font-mono text-xs text-muted-foreground">
      {ticks.map((tick) => <li key={tick.left} className="animate-in fade-in">event: next · {JSON.stringify(tick)}</li>)}
      {ticks.length > 0 && !open && <li className="animate-in fade-in">event: complete</li>}
    </ol>
  </Demo>
}

export default function GraphQLDemo() {
  return <FeaturePage slug="graphql">
    <Section title="A typed operation">
      <TypedOperation />
      <Prose><p>The operation lives in <code>app/graphql/breads.graphql</code>. The build checks it against the schema and gives it an ID; <code>$graphql</code> sends only that ID, and <code>data</code> is typed from the selection.</p></Prose>
    </Section>
    <Section title="The endpoint">
      <Playground />
      <Prose><p>Any query can be posted to <code>/api/graphql</code>. Hamur parses and validates it itself, with no <code>graphql</code> package. A typo is a <code>422</code> with the line and column; a query deeper than the limit is refused before it runs.</p></Prose>
    </Section>
    <Section title="Subscriptions">
      <Subscription />
      <Prose><p>A subscription is answered as server-sent events: one <code>next</code> per event, then <code>complete</code>. Each minute here is one second.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/graphql/schema.graphql">{`
type Bread {
  id: ID!
  name: String!
  origin: String!
  neighbours: [Bread!]!
}

type Query {
  breads(origin: String, first: Int = 5): [Bread!]!
  bread(id: ID!): Bread
}`}</Code>
      <Code file="server/graphql/breads.resolver.ts">{`
export default defineResolvers({
  Query: {
    bread: async (_parent, { id }) => {
      const [row] = await useDatabase().sql\`select * from breads where id = \${Number(id)}\`
      return row ? toBread(row) : null
    },
  },
  Subscription: {
    proof: {
      async *subscribe(_parent, { minutes }) {
        for (let left = minutes; left >= 0; left--) yield { proof: { left, done: left === 0 } }
      },
    },
  },
})`}</Code>
      <Code file="app/pages/features/graphql.tsx">{`
import { BreadsFrom } from "#hamur/graphql-operations"

const { data, errors } = await $graphql(BreadsFrom, { origin: "Italy" })
data?.breads   // { id: string; name: string; hydration: number }[]`}</Code>
      <Code file="hamur.config.ts">{`
server: { graphql: { limits: { depth: 6, cost: 500 } } }`}</Code>
    </Section>
  </FeaturePage>
}
