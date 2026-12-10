import { Link, useHead } from "@hamur/adapter-react"
import { ContentRenderer, useContentPage } from "@hamur/content/react"
import { ArrowLeft } from "lucide-react"
import { Time } from "@hamur/adapter-react"

/** One note of the "notes" collection: the entry whose path is the route path. */
export default function NotePage() {
  const page = useContentPage("notes")
  useHead({ title: page.title })
  return <main className="mx-auto w-full max-w-2xl px-4 pt-8 pb-24 sm:pt-12">
    <p className="m-0 text-sm text-muted-foreground"><Link to="/features/content" className="inline-flex items-center gap-1 hover:text-foreground"><ArrowLeft className="size-3.5" />Content</Link></p>
    <p className="mt-6 mb-0 flex flex-wrap gap-x-2 text-xs text-muted-foreground"><Time datetime={page.date} dateStyle="long" timeZone="UTC" /><span aria-hidden="true">·</span><span>{page.tags.join(", ")}</span><span aria-hidden="true">·</span><span>{Math.max(1, Math.round(page.readingTime))} min read</span></p>
    <div className="mt-2 grid min-w-0 gap-3 text-sm leading-6 wrap-break-word [&_h1]:mb-0 [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:tracking-tight [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 [&_p]:m-0 [&_table]:w-full [&_td]:border-b [&_td]:py-1.5 [&_th]:border-b [&_th]:py-1.5 [&_th]:text-left"><ContentRenderer value={page} /></div>
  </main>
}
