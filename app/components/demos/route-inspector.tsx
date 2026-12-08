import { useRoute } from "@hamur/adapter-react"

/** Prints what useRoute() returns for the current page. */
export function RouteInspector() {
  const route = useRoute()
  const shown = { path: route.path, params: route.params, query: route.query, name: route.name }
  return <pre className="m-0 overflow-x-auto rounded-lg bg-muted/60 p-4 font-mono text-[13px] leading-relaxed">{JSON.stringify(shown, null, 2)}</pre>
}
