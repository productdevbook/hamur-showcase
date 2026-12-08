import { SubPage } from "#app/components/feature-page.tsx"
import { Freshness } from "#app/components/demos/freshness.tsx"

export default function IsrPage() {
  return <SubPage parent="rendering" title="Incremental">
    <p className="m-0 text-sm leading-6 text-muted-foreground">Made on the first request for this path and kept for 30 s, then made again.</p>
    <Freshness rule="isr: 30" />
    <p className="m-0 text-sm"><a href="/features/rendering" className="font-medium underline-offset-4 hover:underline">All rendering modes</a></p>
  </SubPage>
}
