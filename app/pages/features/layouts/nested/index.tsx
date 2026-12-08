export default function NestedOverview() {
  return <div className="grid gap-3 text-sm leading-6 text-muted-foreground animate-in fade-in slide-in-from-bottom-1 duration-300">
    <p className="m-0"><span className="font-medium text-foreground">Overview</span> renders from <code className="font-mono text-foreground">nested/index.tsx</code>.</p>
    <p className="m-0">Press the counter, then open Settings or Activity. The parent stays mounted; only this part changes.</p>
  </div>
}
