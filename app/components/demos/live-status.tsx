import { cn } from "cn"
import type { LiveStatus } from "#hooks/use-live"

/** A dot and a word for the state of a live stream. */
export function LiveBadge({ status }: { status: LiveStatus }) {
  return <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
    <span className={cn("size-1.5 rounded-full", status === "live" ? "bg-emerald-500" : status === "stalled" ? "bg-amber-500" : "animate-pulse bg-muted-foreground/50")} />
    {status === "live" ? "Live" : status === "stalled" ? "Waiting for the stream" : "Connecting"}
  </span>
}

/** Shown when a stream sends nothing: the known dev-server limitation, and how to see it work. */
export function StalledNote({ status }: { status: LiveStatus }) {
  if (status !== "stalled") return null
  return <p className="m-0 rounded-lg bg-muted/60 px-3 py-2 text-xs leading-5 text-muted-foreground animate-in fade-in">
    No value yet. <code className="font-mono text-foreground">hamur dev</code> holds a streamed answer until it ends (<a href="https://github.com/productdevbook/hamur/issues/136" className="underline underline-offset-2 hover:text-foreground">hamur#136</a>). Run <code className="font-mono text-foreground">bun run build && bun run preview</code> to see it stream.
  </p>
}
