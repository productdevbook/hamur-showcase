import { Link, useData } from "@hamur/adapter-react"
import { At, Demo, Readout, SubPage } from "#app/components/feature-page.tsx"
import type { Route } from "./+types/[id]"

export default function LoadedPlanet() {
  const { planet, servedAt, loadedAt } = useData<Route.Name>()
  return <SubPage parent="loaders" title={planet.name}>
    <Demo className="grid py-2">
      <Readout label="Moons">{planet.moons}</Readout>
      <Readout label="One day">{planet.day}</Readout>
      <Readout label="Handler answered at"><At value={servedAt} /></Readout>
      <Readout label="Load finished at"><At value={loadedAt} /></Readout>
    </Demo>
    <p className="m-0 text-sm"><Link to="/features/loaders" className="font-medium underline-offset-4 hover:underline">Back to the list</Link></p>
  </SubPage>
}
