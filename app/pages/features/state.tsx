import { Link, Time, useOnline, useState as useAppState } from "@hamur/adapter-react"
import { defineState } from "hamur/app"
import { cn } from "cn"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

const counter = defineState<number>("showcase:counter", () => 0)
const openedAt = defineState<string>("showcase:opened-at", () => new Date().toISOString())

function Writer() {
  const [count, setCount] = useAppState(counter)
  return <div className="flex items-center justify-between gap-3">
    <span className="text-sm text-muted-foreground">Component A writes</span>
    <Button size="sm" variant="outline" onClick={() => setCount((value) => value + 1)}>Add one ({count})</Button>
  </div>
}

function Reader() {
  const [count] = useAppState(counter)
  return <div className="flex items-center justify-between gap-3">
    <span className="text-sm text-muted-foreground">Component B reads</span>
    <span key={count} className="font-mono text-sm tabular-nums animate-in fade-in zoom-in-90">{count}</span>
  </div>
}

function Status() {
  const online = useOnline()
  const [opened] = useAppState(openedAt)
  return <div className="grid">
    <Readout label="useOnline()"><span className={cn("inline-flex items-center gap-1.5", online ? "text-emerald-600 dark:text-emerald-400" : "text-destructive")}><span className="size-1.5 rounded-full bg-current" />{online ? "online" : "offline"}</span></Readout>
    <Readout label="App opened"><Time datetime={opened} relative relativeInterval={10_000} /></Readout>
  </div>
}

export default function StateDemo() {
  return <FeaturePage slug="state">
    <Section title="Shared state">
      <Demo className="grid gap-3">
        <Writer />
        <Reader />
      </Demo>
      <Prose><p>The two components share one key. The value is set on the server render and carried to the browser in the page payload, so there is no flash. Go to <Link to="/" className="text-foreground underline underline-offset-4">another page</Link> and come back: it is still there.</p></Prose>
    </Section>
    <Section title="Online status and relative time">
      <Demo className="py-2"><Status /></Demo>
      <Prose><p>Turn the network off in the browser's developer tools to see <code>useOnline</code> change. <code>&lt;Time relative&gt;</code> renders the same text on the server and in the browser, then keeps it fresh.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/state.tsx">{`
import { useState } from "@hamur/adapter-react"
import { defineState } from "hamur/app"

const counter = defineState<number>("showcase:counter", () => 0)

const [count, setCount] = useState(counter)   // in any component`}</Code>
    </Section>
  </FeaturePage>
}
