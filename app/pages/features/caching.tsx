import { useState } from "react"
import { expireClock, readCachedTime } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { At, Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

type Read = { id: number; computedAt: string; servedAt: string; tookMs: number }

function CachedFunction() {
  const [reads, setReads] = useState<Read[]>([])
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState("")
  async function read() {
    setBusy(true)
    try {
      const value = await readCachedTime()
      setReads((list) => [{ id: Date.now(), ...value }, ...list].slice(0, 5))
      setNote("")
    } finally { setBusy(false) }
  }
  async function expire() {
    await expireClock()
    setNote("Expired. The next read computes a new value.")
  }
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex gap-2">
        <Button size="sm" variant="outline" disabled={busy} onClick={() => void read()}>{busy ? "Reading…" : "Read"}</Button>
        <Button size="sm" variant="ghost" onClick={() => void expire()}>Expire the tag</Button>
      </div>
      {note && <p className="m-0 text-xs text-muted-foreground animate-in fade-in">{note}</p>}
    </div>
    {reads.length > 0 && <table className="w-full text-left text-sm">
      <thead className="text-xs text-muted-foreground"><tr><th className="pb-2 font-normal">Value made at</th><th className="pb-2 font-normal">Took</th><th className="pb-2 text-right font-normal">From</th></tr></thead>
      <tbody>{reads.map((item) => <tr key={item.id} className="border-t animate-in fade-in">
        <td className="py-1.5 font-mono text-xs tabular-nums"><At value={item.computedAt} /></td>
        <td className="py-1.5 font-mono text-xs tabular-nums">{item.tookMs} ms</td>
        <td className="py-1.5 text-right text-xs">{item.tookMs > 300 ? "computed" : <span className="text-emerald-600 dark:text-emerald-400">cache</span>}</td>
      </tr>)}</tbody>
    </table>}
  </Demo>
}

function CachedRoute() {
  const [last, setLast] = useState<{ status: string; computedAt: string } | null>(null)
  async function hit() {
    const response = await fetch("/api/cached-time", { headers: { accept: "application/json" } })
    const body = await response.json() as { computedAt: string }
    setLast({ status: response.headers.get("x-hamur-cache") ?? "not sent", computedAt: body.computedAt })
  }
  return <Demo className="grid gap-3">
    <div className="flex items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">GET /api/cached-time, cached 15 s</p>
      <Button size="sm" variant="outline" onClick={() => void hit()}>Request</Button>
    </div>
    {last && <div className="grid animate-in fade-in">
      <Readout label="x-hamur-cache">{last.status}</Readout>
      <Readout label="Answer made at"><At value={last.computedAt} /></Readout>
    </div>}
  </Demo>
}

export default function CachingDemo() {
  return <FeaturePage slug="caching">
    <Section title="A cached function">
      <CachedFunction />
      <Prose><p>The function waits 700 ms and is cached for 10 seconds under the tag <code>clock</code>. A read from the cache takes a few milliseconds; expiring the tag makes the next read compute again.</p></Prose>
    </Section>
    <Section title="A cached route">
      <CachedRoute />
    </Section>
    <Section title="How it works">
      <Code file="server/cache-demo.ts">{`
const slowTime = defineCachedFunction(async (label: string) => compute(label), {
  maxAge: 10, tags: ["clock"], getKey: (label) => label,
})

export const expireClock = defineHandler({ method: "POST", handler: () => revalidateTag("clock") })

export const cachedRoute = defineHandler({
  route: "/api/cached-time", method: "GET",
  cache: { maxAge: 15 },
  handler: () => ({ computedAt: new Date().toISOString() }),
})`}</Code>
    </Section>
  </FeaturePage>
}
