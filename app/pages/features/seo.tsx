import { useEffect, useState } from "react"
import { useRoute, useSiteConfig } from "@hamur/adapter-react"
import { shareLinks } from "@hamur/seo/share"
import { defineArticle, defineFaqPage, definePerson } from "@hamur/seo/schema"
import { useBreadcrumbItems, useSchemaOrg } from "@hamur/seo/react"
import { ChevronRight } from "lucide-react"
import { Link } from "@hamur/adapter-react"
import { Button } from "#app/components/ui/button.tsx"
import { Input } from "#app/components/ui/input.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

// The first crumb links to "/" by hand: on the server `to` of the root item is undefined, in the browser it is "/" (hydration mismatch, hamur#227).
function Crumbs() {
  const items = useBreadcrumbItems({ overrides: [{ label: "Home" }, { label: "Features" }, { label: "SEO" }] })
  return <nav aria-label="Breadcrumb">
    <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0 text-sm">
      {items.map((item, index) => <li key={item.label + index} className="flex items-center gap-1">
        {index > 0 && <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        {index === 0 ? <Link to="/" className="text-muted-foreground hover:text-foreground">{item.label}</Link> : <span aria-current={item.current ? "page" : undefined} className={item.current ? "font-medium" : "text-muted-foreground"}>{item.label}</span>}
      </li>)}
    </ol>
  </nav>
}

function JsonLd() {
  const [graph, setGraph] = useState<string>()
  useEffect(() => {
    const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')]
    const nodes = scripts.flatMap((script) => {
      try { return [JSON.parse(script.textContent ?? "")] } catch { return [] }
    })
    setGraph(JSON.stringify(nodes.length === 1 ? nodes[0] : nodes, null, 2))
  }, [])
  const [open, setOpen] = useState(false)
  return <Demo className="grid gap-3">
    <div className="flex items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">Read back from the document's <code className="font-mono text-xs">application/ld+json</code> tag.</p>
      <Button size="xs" variant="outline" onClick={() => setOpen((value) => !value)}>{open ? "Collapse" : "Expand"}</Button>
    </div>
    <pre className={"m-0 overflow-auto rounded-lg bg-muted/40 p-3 text-xs leading-relaxed animate-in fade-in " + (open ? "max-h-[28rem]" : "max-h-40")} data-testid="jsonld">{graph ?? "…"}</pre>
  </Demo>
}

function Share() {
  const site = useSiteConfig()
  const route = useRoute()
  const [title, setTitle] = useState("Hamur, a full-stack framework")
  const links = shareLinks({ url: (site.url ?? "http://localhost:3000") + route.path, title, mastodon: "mastodon.social" })
  const networks = ["x", "bluesky", "linkedin", "mastodon", "email"] as const
  return <Demo className="grid gap-3">
    <Input value={title} onChange={(event) => setTitle(event.target.value)} aria-label="Text to share" />
    <ul className="m-0 grid list-none gap-0 divide-y p-0 text-sm" data-testid="share">
      {networks.map((name) => <li key={name} className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-baseline gap-3 py-2">
        <a href={links[name]} target="_blank" rel="noreferrer" className="font-medium underline-offset-4 hover:underline">{name}</a>
        <code className="min-w-0 break-all font-mono text-xs text-muted-foreground">{links[name]}</code>
      </li>)}
    </ul>
  </Demo>
}

const files = ["/robots.txt", "/sitemap.xml"] as const

function Files() {
  const site = useSiteConfig()
  const [file, setFile] = useState<(typeof files)[number]>("/robots.txt")
  const [text, setText] = useState<string>()
  const [robots, setRobots] = useState<string>()
  useEffect(() => {
    let live = true
    setText(undefined)
    void fetch(file).then(async (response) => ({ ok: response.ok, body: await response.text() })).then((result) => { if (live) setText(result.body) }).catch(() => { if (live) setText("could not load " + file) })
    return () => { live = false }
  }, [file])
  useEffect(() => { setRobots(document.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content) }, [])
  return <Demo className="grid gap-4">
    <div>
      <Readout label="site.env">{site.env}</Readout>
      <Readout label="site.indexable">{String(site.indexable)}</Readout>
      <Readout label="meta robots"><span data-testid="robots-meta">{robots ?? "none"}</span></Readout>
    </div>
    <div className="flex gap-1.5" role="group" aria-label="File">
      {files.map((item) => <Button key={item} size="xs" variant={file === item ? "default" : "outline"} aria-pressed={file === item} onClick={() => setFile(item)}>{item}</Button>)}
    </div>
    <pre className="m-0 max-h-60 overflow-auto rounded-lg bg-muted/40 p-3 text-xs leading-relaxed" data-testid="file">{text ?? "…"}</pre>
  </Demo>
}

export default function SeoDemo() {
  const site = useSiteConfig()
  const route = useRoute()
  const base = (site.url ?? "http://localhost:3000") + route.path
  useSchemaOrg([
    defineArticle({
      headline: "How Hamur writes your structured data",
      author: definePerson({ name: "Ada Baker", url: "/features/seo" }),
      datePublished: new Date("2026-12-01"),
      dateModified: new Date("2026-12-08"),
      description: "A demo article on the SEO page of the Hamur showcase.",
    }),
    defineFaqPage({
      mainEntity: [
        { name: "Where does the JSON-LD go?", acceptedAnswer: { text: "Into one script tag in the head, as a single @graph." } },
        { name: "Is this page indexed?", acceptedAnswer: { text: "Not in dev: every answer carries noindex until site.env is production." } },
      ],
    }),
  ])
  return <FeaturePage slug="seo">
    <Section title="Breadcrumbs">
      <Demo><Crumbs /></Demo>
      <Prose><p><code>useBreadcrumbItems</code> turns the path into one item per prefix and adds a <code>BreadcrumbList</code> to the graph. A prefix without a page has no link, so a crumb never leads to a 404.</p></Prose>
    </Section>
    <Section title="Structured data">
      <JsonLd />
      <Prose><p>This page calls <code>useSchemaOrg</code> with an <code>Article</code> and a <code>FAQPage</code>. The module joins them with the site's <code>WebSite</code> and <code>WebPage</code> into one graph, gives each node an <code>@id</code> ({base}#article) and makes relative URLs absolute from <code>site.url</code>.</p></Prose>
    </Section>
    <Section title="Share links">
      <Share />
    </Section>
    <Section title="robots.txt and sitemap.xml">
      <Files />
      <Prose><p>Outside production <code>site.indexable</code> is <code>false</code>: every page answers <code>noindex, nofollow</code> and <code>robots.txt</code> disallows everything, so a preview never ends up in a search engine. The sitemap lists every page route with its absolute URL. Set <code>site.env: "production"</code>, or <code>HAMUR_SITE_ENV=production</code> where the server runs, to open the site up.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/seo.tsx">{`
        useSchemaOrg([
          defineArticle({
            headline: "How Hamur writes your structured data",
            author: definePerson({ name: "Ada Baker" }),
            datePublished: new Date("2026-12-01"),
          }),
          defineFaqPage({ mainEntity: [{ name: "Is it free?", acceptedAnswer: { text: "Yes." } }] }),
        ])
        const crumbs = useBreadcrumbItems()
        const links = shareLinks({ url, title }) // { x, bluesky, linkedin, email, … }`}</Code>
    </Section>
  </FeaturePage>
}
