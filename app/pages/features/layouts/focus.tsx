import { useHead } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { Code } from "#app/components/feature-page.tsx"

export const meta = { layout: "focus" } satisfies PageMeta

export default function FocusPage() {
  useHead({ title: "Focus layout" })
  return <main className="mx-auto grid w-full max-w-md gap-6 px-4 pt-6 pb-24">
    <div className="grid gap-2 rounded-xl border bg-background p-6 shadow-xs animate-in fade-in slide-in-from-bottom-1 duration-300">
      <h1 className="m-0 text-xl font-semibold tracking-tight">Another layout</h1>
      <p className="m-0 text-sm leading-6 text-muted-foreground">This page sets <code className="font-mono text-foreground">meta.layout</code> to <code className="font-mono text-foreground">"focus"</code>, so <code className="font-mono text-foreground">app/layouts/focus.tsx</code> draws the frame. The site header is gone, and the page sits on a tinted background.</p>
    </div>
    <Code file="app/layouts/focus.tsx">{`
  export default function FocusLayout({ children }) {
    return <div className="min-h-dvh bg-muted/50">
      <header>…</header>
      {children}
    </div>
  }`}</Code>
  </main>
}
