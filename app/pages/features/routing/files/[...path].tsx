import { useRoute } from "@hamur/adapter-react"
import { SubPage } from "#app/components/feature-page.tsx"
import { RouteInspector } from "#app/components/demos/route-inspector.tsx"

export default function RoutingCatchAll() {
  const { params } = useRoute()
  const path = ([] as string[]).concat(params.path ?? [])
  return <SubPage parent="routing" title="Catch-all segment">
    <p className="m-0 text-sm text-muted-foreground"><code className="font-mono text-foreground">[...path].tsx</code> receives every segment after <code className="font-mono text-foreground">files/</code> as an array:</p>
    <ol className="m-0 flex flex-wrap gap-2 p-0 text-sm">{path.map((part, index) => <li key={index} className="list-none rounded-md border px-2 py-0.5 font-mono">{part}</li>)}</ol>
    <RouteInspector />
  </SubPage>
}
