import type { ReactNode } from "react"
import { Link, Time, useHead } from "@hamur/adapter-react"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import { cn } from "cn"
import { docsUrl, featureBySlug, features, type FeatureSlug } from "#app/lib/features.ts"

/** The frame of every demo page: title, summary, the demo, how it works, docs and the next feature. */
export function FeaturePage({ slug, children }: { slug: FeatureSlug; children?: ReactNode }) {
  const feature = featureBySlug(slug)
  const index = features.findIndex((item) => item.slug === slug)
  const previous = features[index - 1]
  const next = features[index + 1]
  useHead({ title: feature.title, meta: [{ name: "description", content: feature.summary }] })
  return <main className="mx-auto w-full max-w-2xl px-4 pt-8 pb-24 sm:pt-12">
    <p className="m-0 text-sm text-muted-foreground"><Link to="/" className="hover:text-foreground">Features</Link><span className="mx-1.5" aria-hidden="true">/</span>{feature.group}</p>
    <h1 className="mt-3 mb-0 text-2xl font-semibold tracking-tight">{feature.title}</h1>
    <p className="mt-2 mb-0 text-muted-foreground">{feature.summary}</p>
    <div className="mt-10 grid grid-cols-1 gap-10">{children}</div>
    <footer className="mt-16 grid gap-6 border-t pt-6">
      <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-sm">{feature.docs.map((doc) => <a key={doc} href={docsUrl(doc)} className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">Docs: {doc}<ArrowUpRight className="size-3.5" /></a>)}</p>
      <nav aria-label="More features" className="grid grid-cols-2 gap-4 text-sm">
        {previous ? <Link to={`/features/${previous.slug}`} className="group grid gap-0.5"><span className="text-xs text-muted-foreground">Previous</span><span className="inline-flex items-center gap-1 font-medium"><ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />{previous.title}</span></Link> : <span />}
        {next ? <Link to={`/features/${next.slug}`} className="group grid justify-items-end gap-0.5 text-right"><span className="text-xs text-muted-foreground">Next</span><span className="inline-flex items-center gap-1 font-medium">{next.title}<ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span></Link> : <span />}
      </nav>
    </footer>
  </main>
}

/** A titled block of the page. */
export function Section({ title, children, className }: { title: string; children?: ReactNode; className?: string }) {
  return <section className={cn("grid grid-cols-1 gap-3", className)}>
    <h2 className="m-0 text-sm font-medium text-muted-foreground">{title}</h2>
    {children}
  </section>
}

/** The bordered box a live demo sits in. */
export function Demo({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={cn("grid-cols-1 rounded-xl border p-5", className)}>{children}</div>
}

/** Source code with the file it lives in. Common indentation is removed, so a sample can be indented in its file (hamur#149). */
export function Code({ file, children }: { file?: string; children: string }) {
  const lines = children.replace(/^\n+|\s+$/g, "").split("\n")
  const indent = Math.min(...lines.filter((line) => line.trim()).map((line) => /^ */.exec(line)![0].length))
  const text = Number.isFinite(indent) ? lines.map((line) => line.slice(indent)).join("\n") : ""
  return <figure className="m-0 overflow-hidden rounded-xl border bg-muted/40">
    {file && <figcaption className="border-b px-4 py-2 font-mono text-xs text-muted-foreground">{file}</figcaption>}
    <pre className="m-0 overflow-x-auto p-4 text-[13px] leading-relaxed"><code className="font-mono">{text}</code></pre>
  </figure>
}

/** Prose in a demo page. */
export function Prose({ children }: { children?: ReactNode }) {
  return <div className="grid gap-3 text-sm leading-6 text-muted-foreground [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[12.5px] [&_code]:text-foreground [&_strong]:font-medium [&_strong]:text-foreground">{children}</div>
}

/** A label and a value, for showing what the server sent. */
export function Readout({ label, children }: { label: string; children?: ReactNode }) {
  return <div className="flex items-baseline justify-between gap-4 border-b py-2 text-sm last:border-b-0">
    <span className="text-muted-foreground">{label}</span>
    <span className="min-w-0 truncate text-right font-mono text-[13px] tabular-nums">{children}</span>
  </div>
}

/** A page under a feature, such as a dynamic route of the routing demo. */
export function SubPage({ parent, title, children }: { parent: FeatureSlug; title: string; children?: ReactNode }) {
  const feature = featureBySlug(parent)
  useHead({ title })
  return <main className="mx-auto w-full max-w-2xl px-4 pt-8 pb-24 sm:pt-12">
    <p className="m-0 text-sm text-muted-foreground"><Link to="/" className="hover:text-foreground">Features</Link><span className="mx-1.5" aria-hidden="true">/</span><Link to={`/features/${parent}`} className="hover:text-foreground">{feature.title}</Link></p>
    <h1 className="mt-3 mb-0 text-2xl font-semibold tracking-tight">{title}</h1>
    <div className="mt-8 grid grid-cols-1 gap-8">{children}</div>
  </main>
}

/** A row of links that lead to the parts of a demo. */
export function LinkList({ children }: { children?: ReactNode }) {
  return <ul className="m-0 grid grid-cols-1 list-none divide-y rounded-xl border p-0 text-sm [&>li>:first-child]:min-w-0 [&>li>:first-child]:wrap-break-word [&>li>:last-child]:shrink-0 [&>li]:flex [&>li]:items-center [&>li]:justify-between [&>li]:gap-4 [&>li]:px-4 [&>li]:py-3">{children}</ul>
}

/** A time of day, rendered the same on the server and in the browser (UTC). */
export function At({ value }: { value: Date | string | number }) {
  return <Time datetime={value} timeStyle="long" timeZone="UTC" />
}
