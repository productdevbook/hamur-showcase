import { Link } from "@hamur/adapter-react"
import { SubPage } from "#app/components/feature-page.tsx"
import { RouteInspector } from "#app/components/demos/route-inspector.tsx"
import type { Route } from "./+types/[id]"
import { useRoute } from "@hamur/adapter-react"

export default function RoutingParam() {
  const { params } = useRoute<Route.Name>()
  return <SubPage parent="routing" title={`Dynamic segment: ${params.id}`}>
    <p className="m-0 text-sm text-muted-foreground">This page is <code className="font-mono text-foreground">[id].tsx</code>. Try another value:</p>
    <p className="m-0 flex flex-wrap gap-3 text-sm">{["mercury", "earth", "saturn"].map((id) => <Link key={id} to={`/features/routing/${id}`} className="underline underline-offset-4">{id}</Link>)}</p>
    <RouteInspector />
  </SubPage>
}
