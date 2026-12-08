import { Code, FeaturePage, LinkList, Prose, Section } from "#app/components/feature-page.tsx"

const modes = [
  { href: "/features/rendering/prerendered", title: "Prerendered", rule: "prerender: true" },
  { href: "/features/rendering/swr", title: "Stale while revalidate", rule: "swr: 10" },
  { href: "/features/rendering/isr", title: "Incremental", rule: "isr: 30" },
  { href: "/features/rendering/spa", title: "Client only", rule: "ssr: false" },
]

export default function RenderingDemo() {
  return <FeaturePage slug="rendering">
    <Section title="Try it">
      <LinkList>
        {modes.map((mode) => <li key={mode.href}><a href={mode.href} className="font-medium underline-offset-4 hover:underline">{mode.title}</a><span className="font-mono text-xs text-muted-foreground">{mode.rule}</span></li>)}
      </LinkList>
      <Prose><p>These links load the whole page, so you see the HTML the server sends. Every other page here is rendered on each request and streamed.</p></Prose>
    </Section>
    <Section title="How it works">
      <Prose><p>A route rule in <code>hamur.config.ts</code> picks how a path is made. Under <code>hamur dev</code> every request renders, so all four look fresh; run <code>bun run build</code> and <code>bun run preview</code> and reload each one to see the difference.</p></Prose>
      <Code file="hamur.config.ts">{`
routeRules: {
  "/features/rendering/prerendered": { prerender: true },
  "/features/rendering/swr": { swr: 10 },
  "/features/rendering/isr": { isr: 30 },
  "/features/rendering/spa": { ssr: false },
}`}</Code>
    </Section>
  </FeaturePage>
}
