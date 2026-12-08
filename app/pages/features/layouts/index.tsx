import { Link } from "@hamur/adapter-react"
import { Code, FeaturePage, LinkList, Prose, Section } from "#app/components/feature-page.tsx"

export default function LayoutsDemo() {
  return <FeaturePage slug="layouts">
    <Section title="Try it">
      <LinkList>
        <li><Link to="/features/layouts/focus" className="font-medium underline-offset-4 hover:underline">A page with another layout</Link><span className="font-mono text-xs text-muted-foreground">layout: "focus"</span></li>
        <li><Link to="/features/layouts/bare" className="font-medium underline-offset-4 hover:underline">A page with no layout</Link><span className="font-mono text-xs text-muted-foreground">layout: false</span></li>
        <li><Link to="/features/layouts/nested" className="font-medium underline-offset-4 hover:underline">Nested routes</Link><span className="font-mono text-xs text-muted-foreground">nested.tsx + Outlet</span></li>
      </LinkList>
    </Section>
    <Section title="How it works">
      <Prose>
        <p>Every page is drawn inside <code>app/layouts/default.tsx</code>, which adds the header above. A page names another layout in its <code>meta</code>, or turns layouts off with <code>false</code>. <code>app/app.tsx</code> wraps every layout; this app keeps the theme script and the loading bar there, so they work on every page.</p>
      </Prose>
      <Code file="app/pages/features/layouts/focus.tsx">{`
  import type { PageMeta } from "hamur/app"

  export const meta = { layout: "focus" } satisfies PageMeta

  export default function FocusPage() {
    return <main>…</main>
  }`}</Code>
      <Prose><p>A page with a folder of the same name is a parent. Its children render where it puts <code>&lt;Outlet /&gt;</code>, and the parent keeps its state while they change.</p></Prose>
      <Code file="app/pages/features/layouts/nested.tsx">{`
  import { Outlet } from "@hamur/adapter-react"

  export default function Nested() {
    return <section>
      <h1>Nested routes</h1>
      <Outlet />
    </section>
  }`}</Code>
    </Section>
  </FeaturePage>
}
