import { Link, Outlet } from "@hamur/adapter-react"
import { useState } from "react"
import { Button } from "#app/components/ui/button.tsx"
import { SubPage } from "#app/components/feature-page.tsx"

const tabs = [
  { to: "/features/layouts/nested", label: "Overview" },
  { to: "/features/layouts/nested/settings", label: "Settings" },
  { to: "/features/layouts/nested/activity", label: "Activity" },
] as const

export default function NestedParent() {
  const [count, setCount] = useState(0)
  return <SubPage parent="layouts" title="Nested routes">
    <p className="m-0 text-sm leading-6 text-muted-foreground">This title and the counter belong to <code className="font-mono text-foreground">nested.tsx</code>. The tabs change only what renders in its <code className="font-mono text-foreground">&lt;Outlet /&gt;</code>, so the count survives a tab change.</p>
    <div><Button variant="outline" size="sm" onClick={() => setCount((value) => value + 1)}>Count is {count}</Button></div>
    <div className="grid gap-5">
      <nav aria-label="Nested pages" className="flex gap-5 border-b text-sm">
        {tabs.map((tab) => <Link key={tab.to} to={tab.to} className="-mb-px border-b-2 border-transparent pb-2 text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground">{tab.label}</Link>)}
      </nav>
      <Outlet />
    </div>
  </SubPage>
}
