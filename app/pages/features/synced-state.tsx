import { useSyncedState } from "@hamur/adapter-react"
import { Minus, Plus } from "lucide-react"
import { cn } from "cn"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

const colors = {
  stone: "bg-stone-400",
  rose: "bg-rose-400",
  amber: "bg-amber-400",
  emerald: "bg-emerald-400",
  sky: "bg-sky-400",
  violet: "bg-violet-400",
} as const
type Color = keyof typeof colors

export default function SyncedStateDemo() {
  const [count, setCount] = useSyncedState("showcase:count", 0)
  const [color, setColor] = useSyncedState<Color>("showcase:color", "stone")
  return <FeaturePage slug="synced-state">
    <Section title="Open this page in two tabs">
      <Demo className="grid gap-6">
        <div className="flex items-center justify-between gap-4">
          <span className={cn("block size-14 rounded-full transition-colors duration-500", colors[color] ?? colors.stone)} />
          <div className="flex items-center gap-3">
            <Button size="icon-sm" variant="outline" aria-label="One less" onClick={() => setCount(count - 1)}><Minus /></Button>
            <span className="w-12 text-center font-mono text-3xl font-semibold tabular-nums">{count}</span>
            <Button size="icon-sm" variant="outline" aria-label="One more" onClick={() => setCount(count + 1)}><Plus /></Button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Shared color">
          {(Object.keys(colors) as Color[]).map((name) => <button key={name} type="button" role="radio" aria-checked={name === color} aria-label={name} onClick={() => setColor(name)} className={cn("size-7 rounded-full ring-offset-2 ring-offset-background transition-shadow", colors[name], name === color && "ring-2 ring-foreground")} />)}
        </div>
      </Demo>
      <Prose><p>Both values live on the server, one per key and room. Every tab that uses the same key gets a change as soon as one of them sets it, over one WebSocket per page.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/synced-state.tsx">{`
import { useSyncedState } from "@hamur/adapter-react"

const [count, setCount] = useSyncedState("showcase:count", 0)
const [color, setColor] = useSyncedState("showcase:color", "stone", { room: "default" })`}</Code>
      <Code file="hamur.config.ts">{`
server: { syncedState: true }`}</Code>
    </Section>
  </FeaturePage>
}
