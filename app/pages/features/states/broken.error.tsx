import { Link, clearError, useError } from "@hamur/adapter-react"
import { Button } from "#app/components/ui/button.tsx"
import { SubPage } from "#app/components/feature-page.tsx"

/** Shown instead of broken.tsx when its load throws; the layout around it stays. */
export default function BrokenError() {
  const error = useError()
  return <SubPage parent="states" title="This route failed">
    <div role="alert" className="grid gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm animate-in fade-in">
      <p className="m-0 font-mono text-xs text-destructive">{error?.status} · broken.error.tsx</p>
      <p className="m-0">{error?.message}</p>
      <p className="m-0 text-muted-foreground">Only this route's boundary shows; the header and the layout stay.</p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => void clearError({ redirect: "/features/states/broken?fixed=1" })}>Fix it and retry</Button>
        <Button asChild size="sm" variant="ghost"><Link to="/features/states">Back</Link></Button>
      </div>
    </div>
  </SubPage>
}
