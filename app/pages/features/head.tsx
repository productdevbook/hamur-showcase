import { HeadMeta, useHead, useSeoMeta } from "@hamur/adapter-react"
import { useEffect, useState } from "react"
import { Input } from "#app/components/ui/input.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

const watched: [string, () => string | null | undefined][] = [
  ["<title>", () => document.title],
  ["description", () => document.querySelector('meta[name="description"]')?.getAttribute("content")],
  ["og:title", () => document.querySelector('meta[property="og:title"]')?.getAttribute("content")],
  ["og:type", () => document.querySelector('meta[property="og:type"]')?.getAttribute("content")],
  ["twitter:card", () => document.querySelector('meta[name="twitter:card"]')?.getAttribute("content")],
  ["robots", () => document.querySelector('meta[name="robots"]')?.getAttribute("content")],
  ["<html lang>", () => document.documentElement.lang],
]

function HeadInspector() {
  const [rows, setRows] = useState<[string, string][]>([])
  useEffect(() => {
    const read = () => setRows(watched.map(([label, get]) => [label, get() || "—"]))
    read()
    const observer = new MutationObserver(read)
    observer.observe(document.head, { subtree: true, childList: true, attributes: true, characterData: true })
    return () => observer.disconnect()
  }, [])
  return <div className="grid grid-cols-1">{rows.map(([label, value]) => <Readout key={label} label={label}>{value}</Readout>)}</div>
}

function Playground() {
  const [title, setTitle] = useState("Head and SEO")
  const [hidden, setHidden] = useState(false)
  useHead({ title })
  useSeoMeta({ description: "Set by useSeoMeta in a component.", twitterCard: "summary" })
  return <Demo className="grid gap-5">
    <label className="grid gap-1.5 text-sm"><span className="text-muted-foreground">Title of this tab</span><Input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={hidden} onChange={(event) => setHidden(event.target.checked)} className="size-4 accent-foreground" />Render <code className="font-mono text-[13px]">&lt;HeadMeta name="robots" content="noindex" /&gt;</code></label>
    {hidden && <HeadMeta name="robots" content="noindex" />}
    <HeadInspector />
  </Demo>
}

export default function HeadDemo() {
  return <FeaturePage slug="head">
    <Section title="Try it">
      <Playground />
      <Prose><p>The values above are read from the live <code>&lt;head&gt;</code>. The title goes through <code>titleTemplate</code> from the config, and <code>og:title</code> comes from the page's load file.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/head.tsx">{`
import { HeadMeta, useHead, useSeoMeta } from "@hamur/adapter-react"

useHead({ title })
useSeoMeta({ description: "…", twitterCard: "summary" })
{hidden && <HeadMeta name="robots" content="noindex" />}`}</Code>
      <Code file="app/pages/features/head.load.ts">{`
export const load = (() => ({ ogTitle: "Head and SEO in Hamur" })) satisfies Load

export const head = (({ data }) => ({
  seo: { ogTitle: data.ogTitle, ogType: "article" },
})) satisfies LoadHead<typeof load>`}</Code>
      <Code file="hamur.config.ts">{`
app: { head: { titleTemplate: "%s · Hamur Showcase" } }`}</Code>
    </Section>
  </FeaturePage>
}
