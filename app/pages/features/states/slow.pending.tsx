/** Shown in place of slow.tsx while its load runs. */
export default function SlowPending() {
  return <main className="mx-auto w-full max-w-2xl px-4 pt-8 pb-24 sm:pt-12" aria-busy="true">
    <div className="h-4 w-36 animate-pulse rounded bg-muted" />
    <div className="mt-4 h-7 w-48 animate-pulse rounded bg-muted" />
    <div className="mt-8 grid gap-3">
      <div className="h-4 w-full animate-pulse rounded bg-muted" />
      <div className="h-4 w-4/5 animate-pulse rounded bg-muted" />
      <div className="h-16 w-full animate-pulse rounded-xl bg-muted" />
    </div>
    <p className="mt-6 font-mono text-xs text-muted-foreground">slow.pending.tsx</p>
  </main>
}
