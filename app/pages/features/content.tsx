import { useState } from "react"
import { Link, useAsyncData } from "@hamur/adapter-react"
import { queryCollection } from "@hamur/content/query"
import { ArrowUpRight } from "lucide-react"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

const tags = ["all", "basics", "sourdough", "simit", "toppings"] as const

function Notes() {
  const [tag, setTag] = useState<string>("all")
  const [newest, setNewest] = useState(true)
  const { data: notes = [], pending } = useAsyncData(`notes:${tag}:${newest}`, () => {
    const query = queryCollection("notes").select("title", "path", "description", "date", "tags")
    return (tag === "all" ? query : query.where("tags", "IN", [tag])).order("date", newest ? "DESC" : "ASC").all()
  })
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by tag">
        {tags.map((item) => <Button key={item} size="xs" variant={tag === item ? "default" : "outline"} aria-pressed={tag === item} onClick={() => setTag(item)}>{item}</Button>)}
      </div>
      <Button size="xs" variant="ghost" onClick={() => setNewest((value) => !value)}>{newest ? "Newest first" : "Oldest first"}</Button>
    </div>
    <ul className={"m-0 grid list-none gap-0 divide-y p-0 text-sm transition-opacity " + (pending ? "opacity-60" : "")} aria-live="polite" data-testid="notes">
      {notes.map((note) => <li key={note.path} className="animate-in fade-in py-3 first:pt-0 last:pb-0">
        <Link to={note.path} className="group inline-flex min-w-0 items-center gap-1 font-medium wrap-break-word">{note.title}<ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" /></Link>
        <p className="m-0 mt-0.5 text-muted-foreground wrap-break-word">{note.description}</p>
        <p className="m-0 mt-1 text-xs text-muted-foreground"><span className="font-mono">{note.date}</span> · {note.tags.join(", ")}</p>
      </li>)}
      {notes.length === 0 && !pending && <li className="py-3 text-muted-foreground">No notes with this tag.</li>}
    </ul>
  </Demo>
}

export default function ContentDemo() {
  return <FeaturePage slug="content">
    <Section title="Query the notes collection">
      <Notes />
      <Prose><p>Three Markdown files in <code>content/notes/</code> are one collection. The filter is <code>where("tags", "IN", [tag])</code>, the sort is <code>order("date", …)</code>; the query runs in the browser through the module's query endpoint and on the server during the first render. Click a title: every note is a page of the catch-all route.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="content.config.ts">{`
        notes: defineCollection({
          type: "page",
          source: "notes/**/*.md",
          order: ["date", "DESC"],
          schema: z.object({ date: z.string(), tags: z.array(z.string()).default([]) }),
        })`}</Code>
      <Code file="app/pages/features/content.tsx">{`
        const { data: notes } = useAsyncData(\`notes:\${tag}\`, () =>
          queryCollection("notes")
            .select("title", "path", "date", "tags")
            .where("tags", "IN", [tag])
            .order("date", "DESC")
            .all())`}</Code>
      <Code file="app/pages/notes/[...slug].tsx">{`
        const page = useContentPage("notes")
        return <ContentRenderer value={page} />`}</Code>
    </Section>
  </FeaturePage>
}
