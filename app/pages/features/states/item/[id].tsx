import { Link, useData } from "@hamur/adapter-react"
import { SubPage } from "#app/components/feature-page.tsx"
import type { Route } from "./+types/[id]"

export default function Item() {
  const { id, name } = useData<Route.Name>()
  return <SubPage parent="states" title={name}>
    <p className="m-0 text-sm leading-6 text-muted-foreground">Item {id} exists, so its load returned it. <Link to="/features/states/item/2" className="text-foreground underline underline-offset-4">Item 2</Link> does not.</p>
  </SubPage>
}
