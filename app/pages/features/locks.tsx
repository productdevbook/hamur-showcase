import { isHamurError } from "hamur/app"
import { useState } from "react"
import { bake } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

type Outcome = { caller: string; ok: boolean; text: string }

function Oven() {
  const [outcomes, setOutcomes] = useState<Outcome[]>([])
  const [busy, setBusy] = useState(false)
  async function bakeThree() {
    setBusy(true)
    setOutcomes([])
    await Promise.all(["Baker A", "Baker B", "Baker C"].map(async (caller) => {
      try {
        await bake(caller)
        setOutcomes((list) => [...list, { caller, ok: true, text: "baked, after 2 s" }])
      } catch (error) {
        setOutcomes((list) => [...list, { caller, ok: false, text: isHamurError(error, 409) ? "409, refused at once" : "failed" }])
      }
    }))
    setBusy(false)
  }
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">Three bakers ask for the one oven at the same moment.</p>
      <Button size="sm" variant="outline" disabled={busy} onClick={() => void bakeThree()}>{busy ? "Baking…" : "Start three bakes"}</Button>
    </div>
    {outcomes.length > 0 && <ul className="m-0 grid list-none gap-1 p-0 text-sm" aria-live="polite">
      {outcomes.map((item) => <li key={item.caller} className="flex items-baseline justify-between gap-3 animate-in fade-in slide-in-from-top-1">
        <span>{item.caller}</span>
        <span className={item.ok ? "text-xs text-emerald-600 dark:text-emerald-400" : "text-xs text-muted-foreground"}>{item.text}</span>
      </li>)}
    </ul>}
  </Demo>
}

export default function LocksDemo() {
  return <FeaturePage slug="locks">
    <Section title="One at a time">
      <Oven />
      <Prose><p><code>withLock</code> never waits: a caller that does not get the lock is told at once and decides what to do. Here it answers <code>409</code>. The lock lives in storage, so on a shared driver such as Redis it holds across every instance.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/lock-demo.ts">{`
export const bake = defineHandler({
  method: "POST",
  async handler(caller: string) {
    const result = await withLock("oven", () => bakeFor(caller), { ttl: 10 })
    if (!result.ran) throw createError({ status: 409, message: "The oven is busy" })
    return result.value
  },
})`}</Code>
    </Section>
  </FeaturePage>
}
