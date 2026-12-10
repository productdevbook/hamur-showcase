import { $fetch } from "hamur/app"
import { useEffect, useRef, useState } from "react"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

type Tick = { n: number; label: string }

function Launch() {
  const [ticks, setTicks] = useState<Tick[]>([])
  const [running, setRunning] = useState(false)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => controller.current?.abort(), [])
  async function start() {
    controller.current?.abort()
    const abort = new AbortController()
    controller.current = abort
    setTicks([])
    setRunning(true)
    try {
      for await (const event of $fetch.stream("/api/launch", { signal: abort.signal })) {
        setTicks((list) => [...list, event.data as Tick])
      }
    } catch { } finally { setRunning(false) }
  }
  const last = ticks.at(-1)
  return <Demo className="grid gap-4">
    <div className="flex items-center justify-between gap-3">
      <p className="m-0 font-mono text-4xl font-semibold tracking-tight tabular-nums">{last ? last.label : "T-5"}</p>
      <Button size="sm" variant="outline" disabled={running} onClick={() => void start()}>{running ? "Counting…" : "Start"}</Button>
    </div>
    <ol className="m-0 grid list-none gap-1 p-0 font-mono text-xs text-muted-foreground">
      {ticks.map((tick) => <li key={tick.n} className="animate-in fade-in">data: {JSON.stringify(tick)}</li>)}
      {ticks.length > 0 && !running && <li className="animate-in fade-in">event: end</li>}
    </ol>
  </Demo>
}

export default function StreamsDemo() {
  return <FeaturePage slug="streams">
    <Section title="Server-sent events">
      <Launch />
      <Prose><p>A plain <code>GET</code> route answers <code>text/event-stream</code>. <code>$fetch.stream</code> reads it as an async iterable, stops at <code>event: end</code> and reconnects with <code>Last-Event-ID</code> if the connection drops.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/streams.ts">{`
export const launchStream = defineHandler({
  route: "/api/launch",
  method: "GET",
  raw: true,
  handler(_input: undefined, { event }) {
    return createEventStream(event, async function* (signal) {
      for (let n = 5; n >= 0 && !signal.aborted; n--) {
        yield { data: { n, label: n === 0 ? "Liftoff" : \`T-\${n}\` } }
        await sleep(700)
      }
    })
  },
})`}</Code>
      <Code file="app/pages/features/streams.tsx">{`
for await (const event of $fetch.stream("/api/launch", { signal })) {
  show(event.data)   // { n, label }
}`}</Code>
    </Section>
  </FeaturePage>
}
