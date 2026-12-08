import { Link, useData } from "@hamur/adapter-react"
import { At, Demo, Readout, SubPage } from "#app/components/feature-page.tsx"
import type { Route } from "./+types/broken"

export default function BrokenFixed() {
  const { fixedAt } = useData<Route.Name>()
  return <SubPage parent="states" title="Recovered">
    <p className="m-0 text-sm leading-6 text-muted-foreground"><code className="font-mono text-foreground">clearError()</code> cleared the error and loaded the page again, this time with <code className="font-mono text-foreground">?fixed=1</code>.</p>
    <Demo className="py-2"><Readout label="Loaded at"><At value={fixedAt} /></Readout></Demo>
    <p className="m-0 text-sm"><Link to="/features/states/broken" className="font-medium underline-offset-4 hover:underline">Break it again</Link></p>
  </SubPage>
}
