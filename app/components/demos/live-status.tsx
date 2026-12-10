import { cn } from "cn"
import type { LiveStatus } from "#hooks/use-live"

/** A dot and a word for the state of a live stream. */
export function LiveBadge({ status }: { status: LiveStatus }) {
  return <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
    <span className={cn("size-1.5 rounded-full", status === "live" ? "bg-emerald-500" : "animate-pulse bg-muted-foreground/50")} />
    {status === "live" ? "Live" : "Connecting"}
  </span>
}
