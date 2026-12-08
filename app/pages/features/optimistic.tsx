import { useAction, useAsyncData, useOptimistic } from "@hamur/adapter-react"
import { useState } from "react"
import { cn } from "cn"
import { listReactions, react } from "#server"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

const emojis = ["🍞", "🥐", "🧁"] as const

function Reactions() {
  const initial = useAsyncData(listReactions)
  const send = useAction(react)
  const [failNext, setFailNext] = useState(false)
  const counts: Record<string, number> = send.state ?? initial.data ?? {}
  const shown = useOptimistic(counts, (current, runs) => {
    const next = { ...current }
    for (const run of runs) {
      const input = run.input as { emoji?: string } | undefined
      if (input?.emoji) next[input.emoji] = (next[input.emoji] ?? 0) + 1
    }
    return next
  })
  function tap(emoji: (typeof emojis)[number]) {
    const fail = failNext
    setFailNext(false)
    void send.run({ emoji, fail }).catch(() => {})
  }
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap gap-2">
      {emojis.map((emoji) => <button key={emoji} type="button" onClick={() => tap(emoji)} className="inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors hover:bg-muted active:scale-95">
        <span className="text-lg leading-none">{emoji}</span>
        <span key={shown[emoji]} className={cn("font-mono tabular-nums animate-in fade-in zoom-in-75", shown[emoji] !== counts[emoji] && "text-muted-foreground")}>{shown[emoji] ?? 0}</span>
      </button>)}
    </div>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={failNext} onChange={(event) => setFailNext(event.target.checked)} className="size-4 accent-foreground" />Make the next one fail</label>
    <p className="m-0 min-h-5 text-sm" aria-live="polite">{send.error ? <span className="text-destructive animate-in fade-in">{send.error.message} The count went back.</span> : send.pending ? <span className="text-muted-foreground">Saving… the number is already up.</span> : null}</p>
  </Demo>
}

export default function OptimisticDemo() {
  return <FeaturePage slug="optimistic">
    <Section title="Reactions">
      <Reactions />
      <Prose><p>The server takes 1.2 s to answer. <code>useOptimistic</code> adds the pending runs to the last known value, so the count goes up at once; when a run fails it drops out and the number falls back.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/optimistic.tsx">{`
const send = useAction(react)
const shown = useOptimistic(counts, (current, runs) => {
  const next = { ...current }
  for (const run of runs) next[run.input.emoji] += 1
  return next
})

send.run({ emoji: "🥐" })`}</Code>
    </Section>
  </FeaturePage>
}
