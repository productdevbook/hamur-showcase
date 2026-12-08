import { Link, transitionName, useData } from "@hamur/adapter-react"
import { ArrowLeft } from "lucide-react"
import { cn } from "cn"
import { Readout, SubPage } from "#app/components/feature-page.tsx"
import { planetSwatch } from "#app/lib/planets.ts"
import type { Route } from "./+types/[id]"

export default function PlanetPage() {
  const { planet } = useData<Route.Name>()
  return <SubPage parent="navigation" title={planet.name}>
    <div className="flex flex-wrap items-center gap-8">
      <span className={cn("block size-32 rounded-full shadow-md", planetSwatch[planet.id])} {...transitionName(`planet-${planet.id}`)} />
      <div className="grid min-w-48 flex-1">
        <Readout label="Moons">{planet.moons}</Readout>
        <Readout label="One day">{planet.day}</Readout>
      </div>
    </div>
    <p className="m-0 text-sm"><Link to="/features/navigation" viewTransition className="inline-flex items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="size-4" />All planets</Link></p>
  </SubPage>
}
