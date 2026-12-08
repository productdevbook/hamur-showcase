import { Link, useData, useNavigation, useRouter } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import { Button } from "#app/components/ui/button.tsx"
import { At, Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"
import type { Route } from "./+types/index"

export const meta = { staleTime: 30_000 } satisfies PageMeta

export default function LoadersDemo() {
  const { planets, loadedAt } = useData<Route.Name>()
  const router = useRouter()
  const reloading = useNavigation().revalidation === "loading"
  return <FeaturePage slug="loaders">
    <Section title="Try it">
      <Demo className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-sm text-muted-foreground">Loaded at <span className="font-mono text-foreground tabular-nums"><At value={loadedAt} /></span></p>
          <Button size="sm" variant="outline" disabled={reloading} onClick={() => void router.refresh("planets")}>{reloading ? "Loading…" : "Run the load again"}</Button>
        </div>
        <ul className="m-0 grid list-none divide-y overflow-hidden rounded-lg border p-0 text-sm">
          {planets.map((planet) => <li key={planet.id}><Link to={`/features/loaders/${planet.id}`} className="flex items-center justify-between px-3 py-2 transition-colors hover:bg-muted/50"><span>{planet.name}</span><span className="text-muted-foreground">{planet.moons} {planet.moons === 1 ? "moon" : "moons"}</span></Link></li>)}
        </ul>
        <p className="m-0 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <Link to="/features/loaders/random" className="font-medium underline-offset-4 hover:underline">A random planet (redirect)</Link>
          <Link to="/features/loaders/pluto" className="font-medium underline-offset-4 hover:underline">Pluto (404)</Link>
        </p>
      </Demo>
      <Prose><p>Open a planet and come back within 30 seconds: the time stays, because <code>staleTime</code> keeps this load's data. The button runs only the loads that called <code>depends("planets")</code>.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/loaders/index.load.ts">{`
import type { Load } from "hamur/app"
import { listPlanets } from "#server"

export const load = (async ({ depends }) => {
  depends("planets")
  return { planets: await listPlanets(), loadedAt: new Date() }
}) satisfies Load`}</Code>
      <Code file="app/pages/features/loaders/[id].load.ts">{`
export const load = (async ({ params }) => {
  if (params.id === "random") throw redirect("/features/loaders/mars")
  const planet = await getPlanet({ id: params.id }).catch(() => null)
  if (!planet) notFound(\`No planet called \${params.id}.\`)
  return planet
}) satisfies Load`}</Code>
      <Code file="app/pages/features/loaders/index.tsx">{`
const { planets, loadedAt } = useData<Route.Name>()
router.refresh("planets")`}</Code>
    </Section>
  </FeaturePage>
}
