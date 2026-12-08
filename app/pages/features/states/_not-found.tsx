import { Link, useError } from "@hamur/adapter-react"
import { SubPage } from "#app/components/feature-page.tsx"

/** Shown for notFound() in a load under features/states/. */
export default function StatesNotFound() {
  const error = useError()
  return <SubPage parent="states" title="Not found">
    <div className="grid gap-2 rounded-xl border p-5 text-sm animate-in fade-in">
      <p className="m-0 font-mono text-xs text-muted-foreground">404 · features/states/_not-found.tsx</p>
      <p className="m-0">{error?.message ?? "This item does not exist."}</p>
      <p className="m-0"><Link to="/features/states/item/1" className="font-medium underline-offset-4 hover:underline">Open item 1</Link></p>
    </div>
  </SubPage>
}
