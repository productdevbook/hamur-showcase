import { useAsyncData } from "@hamur/adapter-react"
import { useState } from "react"
import { bakeBread, listenerRuns } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { At, Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

function Bakery() {
  const { data: runs, refresh } = useAsyncData(listenerRuns)
  const [name, setName] = useState("Simit")
  const [busy, setBusy] = useState(false)
  async function emit() {
    setBusy(true)
    try {
      await bakeBread({ name })
      await refresh()
      setTimeout(() => void refresh(), 1200)
    } finally { setBusy(false) }
  }
  return <Demo className="grid gap-4">
    <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void emit() }}>
      <Input aria-label="Bread name" value={name} onChange={(event) => setName(event.target.value)} maxLength={40} className="h-8" />
      <Button size="sm" variant="outline" disabled={busy || !name.trim()}>Emit bread.baked</Button>
    </form>
    <ul className="m-0 grid list-none gap-1.5 p-0 text-sm" aria-live="polite">
      {(runs ?? []).map((run) => <li key={run.at + run.listener} className="grid gap-0.5 animate-in fade-in slide-in-from-top-1 sm:flex sm:items-baseline sm:justify-between sm:gap-3">
        <span className="min-w-0"><span className="font-mono text-xs">{run.listener}</span> <span className="text-muted-foreground">{run.did}</span></span>
        <span className="shrink-0 font-mono text-xs text-muted-foreground"><At value={run.at} /></span>
      </li>)}
      {runs?.length === 0 && <li className="text-muted-foreground">No listener has run yet.</li>}
    </ul>
  </Demo>
}

export default function EventsDemo() {
  return <FeaturePage slug="events">
    <Section title="Announce a fact, let listeners react">
      <Bakery />
      <Prose><p>The handler only emits <code>bread.baked</code>. <code>log-bake</code> runs while it waits; <code>tell-neighbours</code> is queued and runs a moment after the answer, so it shows up a second later.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/events.ts">{`
export default defineAppEvents({
  "bread.baked": z.object({ name: z.string() }),
})`}</Code>
      <Code file="server/listeners/tell-neighbours.ts">{`
export default defineListener({
  on: "bread.baked",
  queue: true,   // runs after the answer, as a task
  async run({ name }, ctx) {
    await record(ctx.listener, \`told the neighbours about "\${name}"\`)
  },
})`}</Code>
      <Code file="server/events-demo.ts">{`
export const bakeBread = defineHandler({
  input: z.object({ name: z.string().min(1) }),
  handler: ({ name }) => emitAppEvent("bread.baked", { name }),
})`}</Code>
    </Section>
  </FeaturePage>
}
