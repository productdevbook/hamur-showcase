import { Link } from "@hamur/adapter-react"
import type { PageMeta } from "hamur/app"
import door from "#app/middleware/door.ts"
import { SubPage } from "#app/components/feature-page.tsx"

export const meta = { middleware: [door] } satisfies PageMeta

export default function Guarded() {
  return <SubPage parent="middleware" title="You got in">
    <p className="m-0 text-sm leading-6 text-muted-foreground">The route middleware in <code className="font-mono text-foreground">app/middleware/door.ts</code> saw <code className="font-mono text-foreground">?key=open</code> and let the navigation through.</p>
    <p className="m-0 text-sm"><Link to="/features/middleware" className="font-medium underline-offset-4 hover:underline">Back</Link></p>
  </SubPage>
}
