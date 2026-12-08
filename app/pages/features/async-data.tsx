import { useAsyncData, useFetch } from "@hamur/adapter-react"
import { useState } from "react"
import { cn } from "cn"
import { getForecast } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { At, Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

const cities = ["Istanbul", "Tokyo", "Oslo", "Lima"]

function Forecast() {
  const [city, setCity] = useState("Istanbul")
  const forecast = useAsyncData(getForecast, () => ({ city }), { watch: [city] })
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap gap-1">{cities.map((name) => <Button key={name} size="sm" variant={name === city ? "secondary" : "ghost"} onClick={() => setCity(name)}>{name}</Button>)}</div>
      <Button size="sm" variant="outline" disabled={forecast.pending} onClick={() => void forecast.refresh()}>Refresh</Button>
    </div>
    <div className={cn("grid transition-opacity duration-200", forecast.pending && "opacity-50")}>
      <Readout label="status">{forecast.status}</Readout>
      <Readout label="data">{forecast.data ? `${forecast.data.city}: ${forecast.data.celsius} °C, ${forecast.data.sky}` : "—"}</Readout>
      <Readout label="answered at">{forecast.data ? <At value={forecast.data.at} /> : "—"}</Readout>
    </div>
  </Demo>
}

function FetchCard() {
  const weather = useFetch("/api/forecast", { query: { city: "Reykjavik" }, lazy: true })
  return <Demo className="grid py-2">
    <Readout label="useFetch status">{weather.status}</Readout>
    <Readout label="data">{weather.data ? `${weather.data.city}: ${weather.data.celsius} °C` : "—"}</Readout>
  </Demo>
}

function ViewportCard() {
  const viewport = useAsyncData("viewport", async () => ({ width: window.innerWidth, height: window.innerHeight }), { server: false })
  return <Demo className="grid py-2">
    <Readout label="server: false">{viewport.data ? `${viewport.data.width} × ${viewport.data.height} px` : "measured in the browser…"}</Readout>
  </Demo>
}

export default function AsyncDataDemo() {
  return <FeaturePage slug="async-data">
    <Section title="A handler with an input">
      <Forecast />
      <Prose><p>The input is a getter, so a new city runs the handler again. The answer waits 350 ms on purpose; the old data stays on screen meanwhile.</p></Prose>
    </Section>
    <Section title="A URL, and a browser-only value">
      <FetchCard />
      <ViewportCard />
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/async-data.tsx">{`
import { useAsyncData, useFetch } from "@hamur/adapter-react"
import { getForecast } from "#server"

const forecast = useAsyncData(getForecast, () => ({ city }), { watch: [city] })
forecast.data, forecast.status, forecast.pending, forecast.refresh()

const weather = useFetch("/api/forecast", { query: { city: "Reykjavik" }, lazy: true })
const viewport = useAsyncData("viewport", async () => window.innerWidth, { server: false })`}</Code>
    </Section>
  </FeaturePage>
}
