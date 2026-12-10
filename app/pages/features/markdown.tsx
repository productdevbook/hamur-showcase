import { MarkdownRenderer } from "@hamur/adapter-react"
import type { MdRoot } from "hamur/markdown"
import { useEffect, useState } from "react"
import { parseNote } from "#server"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

const start = `---
title: Simit
oven: 230
---

# Simit

A ring of dough, dipped in **molasses** and rolled in sesame.

## Steps

1. Knead and rest the dough.
2. Twist two ropes into a ring.
3. Bake at {{ $doc.oven }} °C. :badge[15 min]

> Eat it warm, with tea.
`

/** Typed by hand: the inferred answer type of a recursive tuple is too deep for tsc (hamur#221). */
type Parsed = { ast: MdRoot; title: string; readingTime: number; headings: string[] }

function Badge({ children }: { children?: React.ReactNode }) {
  return <span className="rounded-full border px-1.5 py-0.5 text-xs">{children}</span>
}

function Editor() {
  const [source, setSource] = useState(start)
  const [parsed, setParsed] = useState<Parsed | null>(null)
  useEffect(() => {
    const timer = setTimeout(() => void parseNote({ source }).then((value) => setParsed(value as unknown as Parsed), () => {}), 250)
    return () => clearTimeout(timer)
  }, [source])
  return <Demo className="grid gap-4 md:grid-cols-2">
    <textarea aria-label="Markdown" value={source} onChange={(event) => setSource(event.target.value)} rows={16} spellCheck={false} className="w-full resize-y rounded-md border bg-transparent px-3 py-2 font-mono text-xs leading-5 outline-none focus-visible:ring-2 focus-visible:ring-ring/50" />
    <div className="grid min-w-0 content-start gap-3">
      <article className="markdown-preview min-w-0 text-sm leading-6 [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_h1]:text-lg [&_h1]:font-semibold [&_h2]:mt-3 [&_h2]:font-medium [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2" data-testid="markdown-preview">
        {parsed && <MarkdownRenderer value={parsed.ast} components={{ badge: Badge }} />}
      </article>
      {parsed && <div className="grid border-t pt-2">
        <Readout label="title">{parsed.title}</Readout>
        <Readout label="headings">{parsed.headings.join(", ")}</Readout>
        <Readout label="readingTime">{parsed.readingTime} min</Readout>
      </div>}
    </div>
  </Demo>
}

export default function MarkdownDemo() {
  return <FeaturePage slug="markdown">
    <Section title="Parse on the server, render anywhere">
      <Editor />
      <Prose><p>Markdown is in core, with no module. <code>parseMarkdown</code> runs on Bun and returns the AST as plain arrays, with the title, headings and reading time. <code>MarkdownRenderer</code> renders that AST in the browser and maps <code>:badge[…]</code> to a React component. A <code>.md</code> file in <code>app/pages/</code> is a page too.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/markdown-demo.ts">{`
export const parseNote = defineHandler({
  input: z.object({ source: z.string().max(4000) }),
  async handler({ source }) {
    const doc = await parseMarkdown(source, { file: "note.md" })
    return { ast: doc.ast, title: doc.title, readingTime: doc.readingTime }
  },
})`}</Code>
      <Code file="app/pages/features/markdown.tsx">{`
<MarkdownRenderer value={parsed.ast} components={{ badge: Badge }} />`}</Code>
    </Section>
  </FeaturePage>
}
