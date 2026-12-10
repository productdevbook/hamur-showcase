import { $fetch } from "hamur/app"
import { useEffect, useState } from "react"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

type Bread = { id: number; name: string; origin: string }
type CursorPage = { items: Bread[]; nextCursor: string | null }
type OffsetPage = { items: Bread[]; page: number; perPage: number; total: number; pages: number }

function Feed() {
  const [items, setItems] = useState<Bread[]>([])
  const [cursor, setCursor] = useState<string | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  async function more(from?: string | null) {
    setBusy(true)
    try {
      const page = await $fetch<CursorPage>("/api/breads/feed", { query: from ? { cursor: from } : {} })
      setItems((list) => from ? [...list, ...page.items] : page.items)
      setCursor(page.nextCursor)
    } finally { setBusy(false) }
  }
  useEffect(() => { void more() }, [])
  return <Demo className="grid gap-3">
    <ul className="m-0 grid list-none gap-1 p-0 text-sm" aria-label="Feed">
      {items.map((bread) => <li key={bread.id} className="flex items-baseline justify-between gap-3 animate-in fade-in slide-in-from-top-1"><span>{bread.name}</span><span className="text-xs text-muted-foreground">{bread.origin}</span></li>)}
    </ul>
    <div className="flex items-center justify-between gap-3 border-t pt-3">
      <code className="min-w-0 truncate font-mono text-xs text-muted-foreground">nextCursor: {cursor === undefined ? "…" : JSON.stringify(cursor)}</code>
      <Button size="sm" variant="outline" disabled={busy || !cursor} onClick={() => void more(cursor)}>{cursor === null ? "The end" : "Load more"}</Button>
    </div>
  </Demo>
}

function Table() {
  const [data, setData] = useState<OffsetPage | null>(null)
  async function go(page: number) { setData(await $fetch<OffsetPage>("/api/breads/pages", { query: { page } })) }
  useEffect(() => { void go(1) }, [])
  return <Demo className="grid gap-3">
    <ul className="m-0 grid min-h-36 list-none content-start gap-1 p-0 text-sm" aria-label="Page">
      {data?.items.map((bread) => <li key={bread.id} className="flex items-baseline justify-between gap-3 animate-in fade-in"><span><span className="mr-2 font-mono text-xs text-muted-foreground tabular-nums">#{bread.id}</span>{bread.name}</span><span className="text-xs text-muted-foreground">{bread.origin}</span></li>)}
    </ul>
    <div className="flex items-center justify-between gap-3 border-t pt-3">
      <p className="m-0 text-xs text-muted-foreground">{data ? `Page ${data.page} of ${data.pages}, ${data.total} rows` : "…"}</p>
      <nav aria-label="Pages" className="flex gap-1">
        {Array.from({ length: data?.pages ?? 0 }, (_, index) => index + 1).map((page) => <Button key={page} size="sm" variant={data?.page === page ? "default" : "outline"} className="size-7 p-0 text-xs" onClick={() => void go(page)}>{page}</Button>)}
      </nav>
    </div>
  </Demo>
}

export default function PaginationDemo() {
  return <FeaturePage slug="pagination">
    <Section title="Cursor pages">
      <Feed />
      <Prose><p>The cursor holds the sort values of the last row, so the next page starts right after it. No row is skipped or repeated when rows are added while someone reads.</p></Prose>
    </Section>
    <Section title="Offset pages">
      <Table />
      <Prose><p>Page numbers and a total, for tables where people jump to a page. Both routes check their query and are listed in the OpenAPI document with their answer shape.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/pages-demo.ts">{`
export const breadFeed = defineHandler({
  route: "/api/breads/feed",
  method: "GET",
  input: cursorInput({ limit: { default: 4, max: 10 } }),
  output: cursorPage(bread),
  async handler(input) {
    const page = cursorQuery<Bread>(input, { orderBy: [["name", "asc"], ["id", "asc"]] })
    const rows = await useDatabase().sql\`select id, name, origin from breads
      where \${page.where} order by \${page.orderBy} limit \${page.limit}\`
    return page.page(rows)   // { items, nextCursor }
  },
})`}</Code>
    </Section>
  </FeaturePage>
}
