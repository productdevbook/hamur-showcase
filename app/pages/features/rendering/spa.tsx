import { SubPage } from "#app/components/feature-page.tsx"
import { Freshness } from "#app/components/demos/freshness.tsx"

export default function SpaPage() {
  return <SubPage parent="rendering" title="Client only">
    <p className="m-0 text-sm leading-6 text-muted-foreground">The server sends an empty shell and the browser renders the page, so its data was made in your browser.</p>
    <Freshness rule="ssr: false" />
    <p className="m-0 text-sm"><a href="/features/rendering" className="font-medium underline-offset-4 hover:underline">All rendering modes</a></p>
  </SubPage>
}
