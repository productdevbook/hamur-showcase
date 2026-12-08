import { Link, useRouter } from "@hamur/adapter-react"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, LinkList, Prose, Section } from "#app/components/feature-page.tsx"
import { RouteInspector } from "#app/components/demos/route-inspector.tsx"

export default function RoutingDemo() {
  const router = useRouter()
  return <FeaturePage slug="routing">
    <Section title="Try it">
      <LinkList>
        <li><Link to="/features/routing/mars" className="font-medium hover:underline">/features/routing/mars</Link><span className="text-muted-foreground">[id].tsx</span></li>
        <li><Link to="/features/routing/venus?moons=0" className="font-medium hover:underline">/features/routing/venus?moons=0</Link><span className="text-muted-foreground">[id].tsx + query</span></li>
        <li><Link to="/features/routing/files/notes/2026/december.md" className="font-medium hover:underline">/features/routing/files/notes/2026/december.md</Link><span className="text-muted-foreground">[...path].tsx</span></li>
        <li><Link to="/features/routing/maybe" className="font-medium hover:underline">/features/routing/maybe</Link><span className="text-muted-foreground">[[id]].tsx</span></li>
        <li><Link to="/features/routing/maybe/42" className="font-medium hover:underline">/features/routing/maybe/42</Link><span className="text-muted-foreground">[[id]].tsx</span></li>
      </LinkList>
      <Demo className="grid gap-4">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => void router.navigate(`?tab=${Math.floor(Math.random() * 9) + 1}`, { shallow: true })}>Change the query (shallow)</Button>
          <Button variant="outline" size="sm" onClick={() => void router.navigate("/features/routing/jupiter")}>navigate() to jupiter</Button>
        </div>
        <RouteInspector />
      </Demo>
    </Section>
    <Section title="How it works">
      <Prose><p>Each file under <code>app/pages</code> is a route. Brackets make a segment dynamic, <code>[...path]</code> takes the rest of the path, and <code>[[id]]</code> may be left out. <code>Link</code> is typed: a path that matches no page fails the type check.</p></Prose>
      <Code file="app/pages/">{`
features/routing/index.tsx           /features/routing
features/routing/[id].tsx            /features/routing/:id
features/routing/files/[...path].tsx /features/routing/files/*
features/routing/maybe/[[id]].tsx    /features/routing/maybe and /maybe/:id`}</Code>
      <Code file="app/pages/features/routing/[id].tsx">{`
  import { Link, useRoute } from "@hamur/adapter-react"

  export default function Planet() {
    const { params, query } = useRoute()
    return <h1>{params.id} {query.moons}</h1>
  }`}</Code>
    </Section>
  </FeaturePage>
}
