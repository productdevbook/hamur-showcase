import { useAction } from "@hamur/adapter-react"
import { useState } from "react"
import { serverClock, shout, shouts } from "#server"
import { useLive } from "#hooks/use-live"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { LiveBadge, StalledNote } from "#app/components/demos/live-status.tsx"
import { At, Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

type Shout = { text: string; at: string }

function Clock() {
  const [clock, , status] = useLive(() => serverClock(), null as { now: string } | null, "clock")
  return <Demo className="grid gap-3">
    <div className="flex items-center justify-between gap-3"><LiveBadge status={status} /><span className="font-mono text-xs text-muted-foreground">serverClock()</span></div>
    <p className="m-0 font-mono text-3xl font-semibold tracking-tight tabular-nums">{clock ? <At value={clock.now} /> : "--:--:--"}</p>
    <StalledNote status={status} />
  </Demo>
}

function ShoutBox() {
  const [list, setList, status] = useLive(() => shouts(), [] as Shout[], "shouts")
  const send = useAction(shout)
  const [text, setText] = useState("")
  function submit(event: React.FormEvent) {
    event.preventDefault()
    void send.run({ text }).then((item) => {
      setText("")
      if (status !== "live") setList((current) => [item, ...current].slice(0, 5))
    }, () => {})
  }
  return <Demo className="grid gap-4">
    <form className="flex gap-2" onSubmit={submit}>
      <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Say something to every open tab" aria-label="Shout" maxLength={80} />
      <Button type="submit" disabled={send.pending || !text.trim()}>Send</Button>
    </form>
    <ul className="m-0 grid list-none gap-2 p-0 text-sm">
      {list.map((item) => <li key={item.at + item.text} className="flex items-baseline justify-between gap-3 animate-in fade-in slide-in-from-top-1"><span>{item.text}</span><span className="shrink-0 font-mono text-xs text-muted-foreground"><At value={item.at} /></span></li>)}
      {list.length === 0 && <li className="text-muted-foreground">Nothing yet. Open a second tab and send a line.</li>}
    </ul>
  </Demo>
}

export default function LiveDemo() {
  return <FeaturePage slug="live">
    <Section title="A value the server keeps sending">
      <Clock />
    </Section>
    <Section title="Publish and subscribe">
      <ShoutBox />
      <Prose><p><code>shout</code> publishes to a topic; <code>shouts</code> is a live handler subscribed to it, so every reader gets the new list at once.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/live-demo.ts">{`
export const serverClock = defineHandler({
  live: true,
  async *handler(_input: undefined, { signal }) {
    while (!signal.aborted) {
      yield { now: new Date().toISOString() }
      await sleep(1000)
    }
  },
})

export const shout = defineHandler({
  input: z.object({ text: z.string().min(1).max(80) }),
  handler: ({ text }) => publish("showcase:shouts", { text, at: new Date().toISOString() }),
})

export const shouts = defineHandler({
  live: true,
  async *handler(_input: undefined, { signal }) {
    const messages = subscribe("showcase:shouts", { signal })
    yield [...recent]
    for await (const _ of messages) yield [...recent]
  },
})`}</Code>
      <Code file="app/pages/features/live.tsx">{`
const query = serverClock()          // a LiveQuery
query.subscribe((value) => show(value))`}</Code>
    </Section>
  </FeaturePage>
}
