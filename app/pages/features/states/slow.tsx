import { Link, useData } from "@hamur/adapter-react"
import { At, Demo, Readout, SubPage } from "#app/components/feature-page.tsx"
import type { Route } from "./+types/slow"

export default function SlowState() {
  const { loadedAt } = useData<Route.Name>()
  return <SubPage parent="states" title="Loaded">
    <p className="m-0 text-sm leading-6 text-muted-foreground">While the load ran, <code className="font-mono text-foreground">slow.pending.tsx</code> held this place. It shows only on a client navigation, after <code className="font-mono text-foreground">pendingMs</code> (400 ms here).</p>
    <Demo className="py-2"><Readout label="Loaded at"><At value={loadedAt} /></Readout></Demo>
    <p className="m-0 text-sm"><Link to="/features/states" className="font-medium underline-offset-4 hover:underline">Back</Link></p>
  </SubPage>
}
