import { useAsyncData } from "@hamur/adapter-react"
import { useState } from "react"
import { cn } from "cn"
import { searchBreads, tableCounts } from "#server"
import { Input } from "#app/components/ui/input.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

function Counts() {
  const counts = useAsyncData(tableCounts)
  return <Demo className="grid py-2">
    {counts.data ? Object.entries(counts.data).map(([table, rows]) => <Readout key={table} label={table}>{rows === 1 ? "1 row" : `${rows} rows`}</Readout>) : <Readout label="tables">…</Readout>}
  </Demo>
}

function Search() {
  const [query, setQuery] = useState("")
  const results = useAsyncData(searchBreads, () => ({ q: query }), { watch: [query] })
  return <Demo className="grid gap-3">
    <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search breads by name or country" aria-label="Search breads" />
    <ul className={cn("m-0 grid list-none gap-1 p-0 text-sm transition-opacity", results.pending && "opacity-60")}>
      {(results.data ?? []).map((bread) => <li key={bread.id} className="flex items-baseline justify-between gap-3 py-1">
        <span className="min-w-0"><span className="font-medium">{bread.name}</span> <span className="text-muted-foreground">{bread.origin}</span></span>
        <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">{bread.hydration}% hydration</span>
      </li>)}
      {results.data?.length === 0 && <li className="py-1 text-muted-foreground">No bread matches.</li>}
    </ul>
  </Demo>
}

export default function DatabaseDemo() {
  return <FeaturePage slug="database">
    <Section title="Tables of this app">
      <Counts />
    </Section>
    <Section title="A parameterized query">
      <Search />
      <Prose><p>The search text goes into the SQL as a bound parameter, never as text, so a quote in it cannot change the query.</p></Prose>
    </Section>
    <Section title="How it works">
      <Prose><p><code>@hamur/db</code> keeps a SQLite file in <code>.data/</code> and applies the numbered files of <code>server/db/migrations</code> in order. Row types are read from the migrations.</p></Prose>
      <Code file="server/db/migrations/0002_create_breads.sql">{`
create table breads (
  id integer primary key autoincrement,
  name text not null,
  origin text not null,
  hydration integer not null
);

insert into breads (name, origin, hydration) values
  ('Simit', 'Türkiye', 58),
  ('Baguette', 'France', 68),
  ('Ciabatta', 'Italy', 80);`}</Code>
      <Code file="server/db-demo.ts">{`
import { useDatabase } from "@hamur/db/server"

export const searchBreads = defineHandler({
  method: "GET",
  input: z.object({ q: z.string().max(60) }),
  handler({ q }) {
    const pattern = \`%\${q}%\`
    return useDatabase().sql\`select id, name, origin, hydration from breads
      where name like \${pattern} or origin like \${pattern} order by name limit 8\`
  },
})`}</Code>
    </Section>
  </FeaturePage>
}
