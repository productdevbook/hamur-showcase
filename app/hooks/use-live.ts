import { useEffect, useState } from "react"

type Live<T> = PromiseLike<T> & { subscribe(callback: (value: T) => void): () => void }
export type LiveStatus = "connecting" | "live" | "stalled"

/**
 * Follows a live handler from an effect, so a navigation never waits for the stream.
 * `stalled` means no value came within 4 s: `hamur dev` holds streamed answers back until they end (hamur#136).
 */
export function useLive<T>(open: () => Live<T>, initial: T, key: string) {
  const [value, setValue] = useState(initial)
  const [status, setStatus] = useState<LiveStatus>("connecting")
  useEffect(() => {
    if (!key) return
    let active = true
    setStatus("connecting")
    const timer = setTimeout(() => { if (active) setStatus((current) => current === "connecting" ? "stalled" : current) }, 4000)
    const take = (next: T) => { if (!active) return; setValue(next); setStatus("live") }
    const query = open()
    query.then(take, () => { /* Keep the last value when the stream fails. */ })
    const stop = query.subscribe(take)
    return () => { active = false; clearTimeout(timer); stop() }
  }, [key])
  return [value, setValue, status] as const
}
