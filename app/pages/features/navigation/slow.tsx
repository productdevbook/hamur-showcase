import { Link, useData } from "@hamur/adapter-react"
import { At, Demo, Readout, SubPage } from "#app/components/feature-page.tsx"
import type { Route } from "./+types/slow"

export default function SlowPage() {
  const { loadedAt } = useData<Route.Name>()
  return <SubPage parent="navigation" title="A slow page">
    <p className="m-0 text-sm leading-6 text-muted-foreground">Its load waited 1.2 s. The old page stayed on screen and the bar at the top ran until this one was ready.</p>
    <Demo className="py-2"><Readout label="Loaded at"><At value={loadedAt} /></Readout></Demo>
    <p className="m-0 text-sm"><Link to="/features/navigation" className="font-medium underline-offset-4 hover:underline">Back to navigation</Link></p>
  </SubPage>
}
