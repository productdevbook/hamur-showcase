import { useData, useRoute } from "@hamur/adapter-react"
import { useEffect, useState } from "react"
import { Button } from "#app/components/ui/button.tsx"
import { At, Demo, Readout } from "#app/components/feature-page.tsx"

/** When this HTML was made, how old it is, and what the server says about its cache. */
export function Freshness({ rule }: { rule: string }) {
  const { generatedAt } = useData<{ generatedAt: string }>()
  const route = useRoute()
  const [now, setNow] = useState<number | null>(null)
  const [cache, setCache] = useState("…")
  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    fetch(location.pathname, { headers: { accept: "text/html" }, cache: "no-store" })
      .then((response) => setCache(response.headers.get("x-hamur-cache") ?? "not sent"), () => setCache("failed"))
    return () => clearInterval(timer)
  }, [])
  const age = now === null ? null : Math.max(0, Math.round((now - Date.parse(generatedAt)) / 1000))
  return <Demo className="grid gap-4">
    <div className="grid">
      <Readout label="Route rule">{rule}</Readout>
      <Readout label="Data made at"><At value={generatedAt} /></Readout>
      <Readout label="Age">{age === null ? "…" : `${age} s`}</Readout>
      <Readout label="useRoute().renderMode">{String(route.renderMode ?? "—")}</Readout>
      <Readout label="x-hamur-cache of a new request">{cache}</Readout>
    </div>
    <div><Button size="sm" variant="outline" onClick={() => location.reload()}>Reload the page</Button></div>
  </Demo>
}
