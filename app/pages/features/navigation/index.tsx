import { Link, transitionName, useNavigation } from "@hamur/adapter-react"
import { cn } from "cn"
import { Code, Demo, FeaturePage, LinkList, Prose, Readout, Section } from "#app/components/feature-page.tsx"
import { planetIds, planetSwatch } from "#app/lib/planets.ts"

function NavigationState() {
  const navigation = useNavigation()
  return <div className="grid">
    <Readout label="state">{navigation.state}</Readout>
    <Readout label="pending">{String(navigation.pending)}</Readout>
    <Readout label="to">{navigation.to ?? "—"}</Readout>
  </div>
}

export default function NavigationDemo() {
  return <FeaturePage slug="navigation">
    <Section title="Loading bar">
      <Demo className="grid gap-4">
        <p className="m-0 text-sm text-muted-foreground">This page's load waits 1.2 s. Click it and watch the bar at the top of the window, and the values below, while this page stays on screen.</p>
        <div><Link to="/features/navigation/slow" className="font-medium underline-offset-4 hover:underline">Open a slow page</Link></div>
        <NavigationState />
      </Demo>
    </Section>
    <Section title="View transitions">
      <Demo>
        <ul className="m-0 flex list-none flex-wrap gap-5 p-0">
          {planetIds.map((id) => <li key={id}>
            <Link to={`/features/navigation/${id}`} viewTransition className="grid justify-items-center gap-2 text-xs capitalize text-muted-foreground transition-colors hover:text-foreground">
              <span className={cn("block size-12 rounded-full shadow-sm", planetSwatch[id])} {...transitionName(`planet-${id}`)} />
              {id}
            </Link>
          </li>)}
        </ul>
      </Demo>
      <Prose><p>Each circle carries <code>transitionName("planet-…")</code>, and the detail page gives its big circle the same name, so the browser morphs one into the other.</p></Prose>
    </Section>
    <Section title="Ask before leaving">
      <LinkList>
        <li><Link to="/features/navigation/editor" className="font-medium underline-offset-4 hover:underline">An editor with unsaved text</Link><span className="font-mono text-xs text-muted-foreground">useBlocker</span></li>
      </LinkList>
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/navigation/index.tsx">{`
import { Link, transitionName, useNavigation } from "@hamur/adapter-react"

const { state, pending, to } = useNavigation()

<Link to="/features/navigation/mars" viewTransition>
  <span {...transitionName("planet-mars")} />
</Link>`}</Code>
      <Prose><p>Links prefetch the code of a page when they scroll into view, and its data on hover. <code>prefetch={"{false}"}</code> turns that off for one link.</p></Prose>
    </Section>
  </FeaturePage>
}
