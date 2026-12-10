import { useEffect, useState } from "react"
import { useScript, useScriptTriggerConsent } from "@hamur/scripts/react"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

type Widget = { bake(loaf: string): string }
type Analytics = { track(name: string): void }
type Marketing = { show(): void }
type Scripted = { ovenWidget?: Widget; demoAnalytics?: Analytics; demoMarketing?: Marketing }
const scripted = () => window as unknown as Scripted

/** Lines a local script reports through a window event, newest last. */
function useLines(event: string) {
  const [lines, setLines] = useState<string[]>([])
  useEffect(() => {
    const listen = (e: Event) => setLines((list) => [...list, String((e as CustomEvent).detail)].slice(-6))
    window.addEventListener(event, listen)
    return () => window.removeEventListener(event, listen)
  }, [event])
  return [lines, () => setLines([])] as const
}

function Lines({ lines }: { lines: string[] }) {
  if (lines.length === 0) return <p className="m-0 text-sm text-muted-foreground">Nothing yet.</p>
  return <ul className="m-0 grid list-none gap-1 p-0 font-mono text-[13px]" aria-live="polite">
    {lines.map((line, index) => <li key={index} className="min-w-0 wrap-break-word animate-in fade-in slide-in-from-top-1">{line}</li>)}
  </ul>
}

function QueuedProxy() {
  const widget = useScript<Widget>({ src: "/demo-scripts/oven-widget.js", key: "oven-widget" }, { trigger: "manual", use: () => scripted().ovenWidget! })
  const [lines, clear] = useLines("oven-widget:call")
  const [queued, setQueued] = useState(0)
  const loaded = widget.status === "loaded"
  return <Demo className="grid gap-4">
    <div className="grid gap-1">
      <Readout label="status">{widget.status}</Readout>
      <Readout label="calls waiting in the queue">{loaded ? 0 : queued}</Readout>
    </div>
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={() => { widget.proxy.bake(loaded ? "Rye" : "Sourdough"); if (!loaded) setQueued((n) => n + 1) }}>{loaded ? "Call it" : "Call before it loads"}</Button>
      <Button size="sm" disabled={widget.status !== "awaitingLoad" && widget.status !== "removed"} onClick={() => void widget.load()}>Load the script</Button>
      <Button size="sm" variant="ghost" disabled={!loaded} onClick={() => { widget.remove(); setQueued(0) }}>Remove</Button>
      <Button size="sm" variant="ghost" disabled={lines.length === 0} onClick={clear}>Clear log</Button>
    </div>
    <Lines lines={lines} />
  </Demo>
}

function Consent() {
  const consent = useScriptTriggerConsent()
  const analytics = useScript<Analytics>("/demo-scripts/analytics.js", { trigger: consent.for("analytics"), use: () => scripted().demoAnalytics! })
  const marketing = useScript<Marketing>("/demo-scripts/marketing.js", { trigger: consent.for("marketing"), use: () => scripted().demoMarketing! })
  const [lines, clear] = useLines("demo-script:event")
  return <Demo className="grid gap-4">
    <div className="grid gap-1">
      <Readout label="analytics.js">{analytics.status}</Readout>
      <Readout label="marketing.js">{marketing.status}</Readout>
    </div>
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onClick={() => consent.accept({ analytics: true, marketing: false })}>Accept analytics only</Button>
      <Button size="sm" onClick={() => consent.accept()}>Accept all</Button>
      <Button size="sm" variant="ghost" onClick={() => consent.revoke()}>Revoke</Button>
    </div>
    <div className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" disabled={analytics.status !== "loaded"} onClick={() => analytics.proxy.track("button")}>Track an event</Button>
      <Button size="sm" variant="outline" disabled={marketing.status !== "loaded"} onClick={() => marketing.proxy.show()}>Show the banner</Button>
      <Button size="sm" variant="ghost" disabled={lines.length === 0} onClick={clear}>Clear log</Button>
    </div>
    <Lines lines={lines} />
  </Demo>
}

export default function ScriptsDemo() {
  return <FeaturePage slug="scripts">
    <Section title="A script you load yourself">
      <QueuedProxy />
      <Prose>
        <p><code>trigger: "manual"</code> adds the tag only when <code>load()</code> is called. Calls made on <code>proxy</code> before that are recorded and replayed in order when the script is ready. Call it first, then load it: the log shows the replay. The script is a local file in <code>public/demo-scripts/</code>, so nothing leaves the machine.</p>
      </Prose>
    </Section>
    <Section title="A script behind consent">
      <Consent />
      <Prose>
        <p>Each script names a consent category. It loads when that category is granted and never on the server. <code>revoke()</code> stops later loads, but a script that already ran stays, since no browser can unload its effects. Hamur stores no choice: your app keeps it and calls <code>accept()</code> on start.</p>
      </Prose>
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/scripts.tsx">{`
const widget = useScript<Widget>(
  { src: "/demo-scripts/oven-widget.js", key: "oven-widget" },
  { trigger: "manual", use: () => window.ovenWidget! },
)

widget.proxy.bake("Sourdough") // queued while awaitingLoad
await widget.load()            // the tag is added, the queue replays`}</Code>
      <Code file="app/pages/features/scripts.tsx">{`
const consent = useScriptTriggerConsent()

useScript("/demo-scripts/analytics.js", { trigger: consent.for("analytics") })
useScript("/demo-scripts/marketing.js", { trigger: consent.for("marketing") })

consent.accept({ analytics: true, marketing: false })`}</Code>
    </Section>
  </FeaturePage>
}
