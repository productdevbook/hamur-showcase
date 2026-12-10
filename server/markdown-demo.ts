import { defineHandler } from "hamur/server"
import { parseMarkdown } from "hamur/markdown"
import * as z from "zod"

/** Parses Markdown on the server; the AST is plain JSON, so the browser renders it. */
export const parseNote = defineHandler({
  input: z.object({ source: z.string().max(4000) }),
  async handler({ source }) {
    const doc = await parseMarkdown(source, { file: "note.md" })
    // The AST goes out as unknown[]: a recursive tuple type is too deep for the answer type (hamur#221).
    return { ast: doc.ast as unknown[], title: doc.title, readingTime: doc.readingTime, headings: doc.headings.map((heading) => heading.text), frontmatter: doc.frontmatter }
  },
})
