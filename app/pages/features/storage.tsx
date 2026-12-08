import { useAction, useAsyncData } from "@hamur/adapter-react"
import { bumpCounter, readCounter } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { At, Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

function Counter() {
  const initial = useAsyncData(readCounter)
  const bump = useAction(bumpCounter)
  const data = bump.state ?? initial.data
  return <Demo className="grid gap-4">
    <div className="flex items-center justify-between gap-3">
      <p className="m-0 text-3xl font-semibold tabular-nums">{data?.visits ?? "…"}</p>
      <Button size="sm" variant="outline" disabled={bump.pending} onClick={() => void bump.run().catch(() => {})}>Add one</Button>
    </div>
    <div className="grid">
      <Readout label="Saved at">{data?.updatedAt ? <At value={data.updatedAt} /> : "—"}</Readout>
      <Readout label="Keys under demo">{data ? data.keys.join(", ") || "—" : "…"}</Readout>
    </div>
  </Demo>
}

export default function StorageDemo() {
  return <FeaturePage slug="storage">
    <Section title="A counter that survives a restart">
      <Counter />
      <Prose><p>The <code>data</code> store is a folder of files in <code>.data/kv</code> here, so the number stays after the server restarts. <code>demo:last-note</code> has a 20-second lifetime and drops out of the keys on its own.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/kv.ts">{`
import { defineHandler, useStorage } from "hamur/server"

export const bumpCounter = defineHandler({
  method: "POST",
  async handler() {
    const kv = useStorage("data")
    await kv.setItem("demo:visits", ((await kv.getItem<number>("demo:visits")) ?? 0) + 1)
    await kv.setItem("demo:last-note", "Expires soon", { ttl: 20 })
    return { visits: await kv.getItem("demo:visits"), keys: await kv.getKeys("demo") }
  },
})`}</Code>
      <Code file="hamur.config.ts">{`
import { redis } from "hamur/storage"

storage: { cache: redis() }   // another driver for another mount; it reads REDIS_URL`}</Code>
    </Section>
  </FeaturePage>
}
