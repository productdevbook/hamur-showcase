import { SubPage } from "#app/components/feature-page.tsx"
import { Freshness } from "#app/components/demos/freshness.tsx"

export default function SwrPage() {
  return <SubPage parent="rendering" title="Stale while revalidate">
    <p className="m-0 text-sm leading-6 text-muted-foreground">Rendered once and served from the cache. After 10 s the next visitor still gets the old copy while a new one is made in the background.</p>
    <Freshness rule="swr: 10" />
    <p className="m-0 text-sm"><a href="/features/rendering" className="font-medium underline-offset-4 hover:underline">All rendering modes</a></p>
  </SubPage>
}
