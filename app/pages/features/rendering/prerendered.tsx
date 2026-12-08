import { SubPage } from "#app/components/feature-page.tsx"
import { Freshness } from "#app/components/demos/freshness.tsx"

export default function PrerenderedPage() {
  return <SubPage parent="rendering" title="Prerendered">
    <p className="m-0 text-sm leading-6 text-muted-foreground">Made once at build time and written to a file. Every visitor gets the same HTML, and the time below never changes in a build.</p>
    <Freshness rule="prerender: true" />
    <p className="m-0 text-sm"><a href="/features/rendering" className="font-medium underline-offset-4 hover:underline">All rendering modes</a></p>
  </SubPage>
}
