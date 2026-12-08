import { useAction } from "@hamur/adapter-react"
import { isHamurError } from "hamur/app"
import { useState } from "react"
import { claimName, countdown, lookupCountry } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { StalledNote } from "#app/components/demos/live-status.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

function ClaimName() {
  const [name, setName] = useState("taken")
  const claim = useAction(claimName)
  const error = claim.error
  const issues = error && isHamurError(error, 400) ? ((error.data as { issues?: { message: string }[] } | undefined)?.issues ?? []) : []
  const conflict = error && isHamurError(error, 409, claimName) ? error : undefined
  return <Demo className="grid gap-3">
    <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); void claim.run({ name }).catch(() => {}) }}>
      <Input value={name} onChange={(event) => setName(event.target.value)} aria-label="Name to claim" aria-invalid={issues.length > 0 || conflict ? true : undefined} />
      <Button type="submit" disabled={claim.pending}>Claim</Button>
    </form>
    <div className="min-h-5 text-sm" aria-live="polite">
      {issues.map((issue) => <p key={issue.message} className="m-0 text-destructive animate-in fade-in">{issue.message}</p>)}
      {conflict && <p className="m-0 text-destructive animate-in fade-in">{conflict.message}. <button type="button" className="text-foreground underline underline-offset-2" onClick={() => setName(conflict.data?.suggestion ?? "")}>Use {conflict.data?.suggestion}</button></p>}
      {claim.state && !error && <p className="m-0 text-emerald-600 animate-in fade-in dark:text-emerald-400">Claimed “{claim.state.name}”.</p>}
    </div>
    <p className="m-0 text-xs text-muted-foreground">Try “taken”, “ab” or “Hello World”.</p>
  </Demo>
}

const codes = ["tr", "jp", "br", "ca", "ng"]

function BatchDemo() {
  const [rows, setRows] = useState<{ code: string; name: string; at: number }[]>([])
  const [busy, setBusy] = useState(false)
  async function run() {
    setBusy(true)
    try { setRows(await Promise.all(codes.map((code) => lookupCountry(code)))) } finally { setBusy(false) }
  }
  const together = rows.length > 1 && rows.every((row) => row.at === rows[0]!.at)
  return <Demo className="grid gap-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">Five calls in the same tick.</p>
      <Button size="sm" variant="outline" disabled={busy} onClick={() => void run()}>Look up 5 countries</Button>
    </div>
    {rows.length > 0 && <ul className="m-0 flex flex-wrap gap-1.5 p-0">{rows.map((row) => <li key={row.code} className="list-none rounded-md border px-2 py-0.5 text-sm animate-in fade-in">{row.name}</li>)}</ul>}
    {rows.length > 0 && <p className="m-0 text-xs text-muted-foreground">{together ? "All five carry the same server timestamp: one request answered them." : "Answered."}</p>}
  </Demo>
}

function CountdownDemo() {
  const [values, setValues] = useState<number[]>([])
  const [running, setRunning] = useState(false)
  const [slow, setSlow] = useState(false)
  async function start() {
    setValues([])
    setRunning(true)
    const timer = setTimeout(() => setSlow(true), 4000)
    try {
      for await (const value of await countdown(5)) { clearTimeout(timer); setSlow(false); setValues((list) => [...list, value]) }
    } catch { } finally { clearTimeout(timer); setRunning(false) }
  }
  return <Demo className="grid gap-3">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">A handler that is an <code className="font-mono text-foreground">async function*</code>.</p>
      <Button size="sm" variant="outline" disabled={running} onClick={() => void start()}>Count down from 5</Button>
    </div>
    <ol className="m-0 flex min-h-8 flex-wrap gap-1.5 p-0">{values.map((value) => <li key={value} className="grid size-8 list-none place-items-center rounded-md border font-mono text-sm tabular-nums animate-in fade-in zoom-in-90">{value}</li>)}</ol>
    <StalledNote status={slow && running ? "stalled" : "live"} />
  </Demo>
}

export default function HandlersDemo() {
  return <FeaturePage slug="handlers">
    <Section title="Validation and typed errors">
      <ClaimName />
    </Section>
    <Section title="Batching">
      <BatchDemo />
    </Section>
    <Section title="Streaming">
      <CountdownDemo />
    </Section>
    <Section title="How it works">
      <Prose><p>A handler is a named export of <code>server/index.ts</code>. Imported from <code>#server</code> in a component it becomes a typed stub that posts its input; on the server it is the function itself.</p></Prose>
      <Code file="server/lab.ts">{`
export const claimName = defineHandler({
  input: z.object({ name: z.string().min(3).regex(/^[a-z0-9-]+$/) }),
  errors: { 409: z.object({ suggestion: z.string() }) },
  handler({ name }) {
    if (name === "taken") throw createError({ status: 409, message: "Taken", data: { suggestion: "taken-42" } })
    return { name, claimedAt: new Date().toISOString() }
  },
})

export const lookupCountry = defineHandler({ batch: true, handler: (codes: string[]) => codes.map(lookup) })

export const countdown = defineHandler({
  async *handler(from: number, { signal }) { for (let n = from; n >= 0 && !signal.aborted; n--) yield n },
})`}</Code>
      <Code file="app/pages/features/handlers.tsx">{`
const claim = useAction(claimName)
await claim.run({ name })
if (isHamurError(claim.error, 409, claimName)) claim.error.data?.suggestion

for await (const n of await countdown(5)) show(n)`}</Code>
    </Section>
  </FeaturePage>
}
