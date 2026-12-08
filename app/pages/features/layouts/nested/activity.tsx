export default function NestedActivity() {
  return <div className="grid gap-3 text-sm leading-6 text-muted-foreground animate-in fade-in slide-in-from-bottom-1 duration-300">
    <p className="m-0"><span className="font-medium text-foreground">Activity</span> renders from <code className="font-mono text-foreground">nested/activity.tsx</code>.</p>
    <ol className="m-0 grid list-none gap-1.5 p-0">{["Opened the nested page", "Pressed the counter", "Switched to Activity"].map((line, index) => <li key={line} className="flex gap-3"><span className="font-mono text-xs leading-6">{index + 1}</span>{line}</li>)}</ol>
  </div>
}
