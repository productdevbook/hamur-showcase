import { useAction, useReportWebVitals } from "@hamur/adapter-react"
import { useState } from "react"
import { logSomething } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

type Record = { level?: string | number; msg?: string; [key: string]: unknown }

function LogDemo() {
  const write = useAction(logSomething)
  const [records, setRecords] = useState<Record[] | null>(null)
  async function run() {
    const result = await write.run().catch(() => null)
    if (!result) return
    const response = await fetch(`/_hamur/logs?reqId=${encodeURIComponent(result.requestId)}&once=1`).catch(() => null)
    if (!response?.ok) return setRecords([])
    const text = await response.text()
    setRecords(text.split("\n").filter((line) => line.startsWith("data:")).map((line) => { try { return JSON.parse(line.slice(5)) as Record } catch { return { msg: line.slice(5) } } }))
  }
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">A handler that writes two log lines.</p>
      <Button size="sm" variant="outline" disabled={write.pending} onClick={() => void run()}>Write a log line</Button>
    </div>
    {write.state && <div className="grid animate-in fade-in"><Readout label="Request id">{write.state.requestId}</Readout></div>}
    {records && <pre className="m-0 max-h-60 overflow-auto rounded-lg bg-muted/60 p-3 font-mono text-xs leading-relaxed animate-in fade-in">{records.length ? records.map((record) => JSON.stringify(record)).join("\n") : "The dev log stream is not here. It exists only under hamur dev."}</pre>}
  </Demo>
}

function Vitals() {
  const [metrics, setMetrics] = useState<{ name: string; value: number; rating?: string }[]>([])
  useReportWebVitals((metric) => setMetrics((list) => [...list.filter((item) => item.name !== metric.name), { name: metric.name, value: metric.value, rating: (metric as { rating?: string }).rating }]))
  return <Demo className="grid py-2">
    {metrics.length ? metrics.map((metric) => <Readout key={metric.name} label={metric.name}>{metric.name === "CLS" ? metric.value.toFixed(3) : `${Math.round(metric.value)} ms`}{metric.rating ? ` · ${metric.rating}` : ""}</Readout>) : <Readout label="Web vitals">waiting for the browser…</Readout>}
  </Demo>
}

export default function ObservabilityDemo() {
  return <FeaturePage slug="observability">
    <Section title="Structured logs">
      <LogDemo />
      <Prose><p>Each record carries the request id, so the lines of one request can be found together. A field named <code>token</code> is written as <code>[redacted]</code>. Under <code>hamur dev</code> the records are also streamed at <code>/_hamur/logs</code>, which is where the lines above come from.</p></Prose>
    </Section>
    <Section title="Web vitals of this page">
      <Vitals />
      <Prose><p>Some values arrive only after you interact with the page or switch tabs.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/observe.ts">{`
export const logSomething = defineHandler({
  method: "POST",
  handler(_input: undefined, { event }) {
    event.log.info("Showcase log line", { browser, token: "never written" })
    useLogger().child({ name: "audit" }).warn("Audit line without a request")
    return { requestId: getRequestId(event) }
  },
})`}</Code>
      <Code file="app/pages/features/observability.tsx">{`
useReportWebVitals((metric) => send(metric.name, metric.value))`}</Code>
    </Section>
  </FeaturePage>
}
