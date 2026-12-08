export default function NestedSettings() {
  return <div className="grid gap-3 text-sm leading-6 text-muted-foreground animate-in fade-in slide-in-from-bottom-1 duration-300">
    <p className="m-0"><span className="font-medium text-foreground">Settings</span> renders from <code className="font-mono text-foreground">nested/settings.tsx</code>.</p>
    <ul className="m-0 grid list-none gap-2 p-0">{["Email me a summary", "Show completed tasks"].map((label) => <li key={label} className="flex items-center justify-between rounded-lg border px-3 py-2"><span className="text-foreground">{label}</span><span className="font-mono text-xs">on</span></li>)}</ul>
  </div>
}
