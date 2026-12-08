import { Link, useHead } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { Button } from "#app/components/ui/button.tsx"

export const meta = { layout: false } satisfies PageMeta

export default function BarePage() {
  useHead({ title: "No layout" })
  return <main className="grid min-h-dvh place-items-center px-4">
    <div className="grid max-w-sm justify-items-center gap-3 text-center animate-in fade-in zoom-in-95 duration-300">
      <p className="m-0 font-mono text-xs text-muted-foreground">layout: false</p>
      <h1 className="m-0 text-xl font-semibold tracking-tight">Nothing around this page</h1>
      <p className="m-0 text-sm leading-6 text-muted-foreground">No header and no layout. Only <code className="font-mono text-foreground">app/app.tsx</code> still wraps it, which is why the theme and the loading bar keep working.</p>
      <Button asChild variant="outline" size="sm" className="mt-2"><Link to="/features/layouts">Back to layouts</Link></Button>
    </div>
  </main>
}
