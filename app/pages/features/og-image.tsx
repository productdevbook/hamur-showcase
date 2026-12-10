import { useEffect, useState } from "react"
import { useRoute } from "@hamur/adapter-react"
import { defineOgImage } from "@hamur/og-image/react"
import { ExternalLink } from "lucide-react"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

const fallbackTitle = "Hamur makes the share image"

function Generator({ title }: { title: string }) {
  const [url, setUrl] = useState<string>()
  const [alt, setAlt] = useState<string>()
  const [read, setRead] = useState(false)
  // The tags are written on the server; the browser reads what the document carries.
  useEffect(() => {
    setUrl(document.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content)
    setAlt(document.querySelector<HTMLMetaElement>('meta[property="og:image:alt"]')?.content)
    setRead(true)
  }, [title])
  const html = url?.replace(/\.png(\?|$)/, ".html$1")
  return <Demo className="grid gap-5">
    <form method="get" className="flex flex-col gap-2 sm:flex-row" onSubmit={(event) => {
      // A document load, not a client navigation: the og tags are written while the server renders.
      event.preventDefault()
      const value = new FormData(event.currentTarget).get("title")
      window.location.assign("?title=" + encodeURIComponent(typeof value === "string" ? value : ""))
    }}>
      <Input name="title" defaultValue={title} maxLength={80} aria-label="Title of the image" className="sm:flex-1" />
      <Button type="submit" size="default">Draw it</Button>
    </form>
    <div className="overflow-hidden rounded-lg border bg-muted/40">
      {url ? <img key={url} src={url} alt={alt ?? ""} width={1200} height={630} className="block h-auto w-full animate-in fade-in" data-testid="preview" /> : <div className="aspect-[1200/630] w-full" />}
    </div>
    <div>
      <Readout label="og:image"><span className="block truncate" data-testid="og-url">{url ?? (read ? "none: ogImage.runtime is off in this build" : "…")}</span></Readout>
      <Readout label="size">1200 × 630</Readout>
      <Readout label="template">Showcase</Readout>
    </div>
    {url && <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-sm">
      <a href={url} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">The image<ExternalLink className="size-3.5" /></a>
      <a href={html} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground" data-testid="html-link">The .html it is drawn from<ExternalLink className="size-3.5" /></a>
    </p>}
  </Demo>
}

export default function OgImageDemo() {
  const route = useRoute()
  const given = route.query.title
  const title = (Array.isArray(given) ? given[0] : given)?.slice(0, 80) || fallbackTitle
  defineOgImage({ template: "Showcase", props: { title, subtitle: "Open Graph images" }, alt: `Share image: ${title}` })
  return <FeaturePage slug="og-image">
    <Section title="Draw an image">
      <Generator title={title} />
      <Prose>
        <p>Type a title and submit: the page renders again on the server with that title, <code>defineOgImage</code> writes the <code>og:image</code> tags, and the preview below is the URL the tag holds. In <code>hamur dev</code> the image is drawn per request by Chrome through <code>Bun.WebView</code>, and the <code>.html</code> link shows the template's document.</p>
        <p>This site leaves <code>ogImage.runtime</code> off, so a production build needs no Chrome and no <code>HAMUR_OG_SECRET</code>: a page that is rendered per request then gets no tags. Prerender a page, or set <code>runtime</code>, to get them there.</p>
      </Prose>
    </Section>
    <Section title="How it works">
      <Code file="app/og/Showcase.ts">{`
        export default defineOgTemplate((props: { title: string }, { site }) => html\`
          <div style="display:flex;width:1200px;height:630px;padding:72px;background:#0a0a0a;color:#fafafa">
            <h1 style="font-size:88px">\${props.title}</h1>
            <span>\${site.name}</span>
          </div>\`)`}</Code>
      <Code file="app/pages/features/og-image.tsx">{`
        defineOgImage({
          template: "Showcase",
          props: { title },
          alt: "Share image: " + title,
        })
        // <meta property="og:image" content="http://localhost:3000/_hamur/og/…png">`}</Code>
    </Section>
  </FeaturePage>
}
