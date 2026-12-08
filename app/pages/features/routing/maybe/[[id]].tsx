import { Link, useRoute } from "@hamur/adapter-react"
import { SubPage } from "#app/components/feature-page.tsx"
import { RouteInspector } from "#app/components/demos/route-inspector.tsx"

export default function RoutingOptional() {
  const { params } = useRoute()
  return <SubPage parent="routing" title={params.id ? `Optional segment: ${String(params.id)}` : "Optional segment, left out"}>
    <p className="m-0 text-sm text-muted-foreground"><code className="font-mono text-foreground">[[id]].tsx</code> answers both with and without the segment. <Link to={params.id ? "/features/routing/maybe" : "/features/routing/maybe/7"} className="text-foreground underline underline-offset-4">{params.id ? "Leave it out" : "Add one"}</Link></p>
    <RouteInspector />
  </SubPage>
}
