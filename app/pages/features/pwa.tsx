import { useEffect, useState } from "react"
import { usePwa } from "@hamur/pwa/react"
import { Download, RefreshCw } from "lucide-react"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

const manifestPath = "/manifest.webmanifest"

function Flag({ on }: { on: boolean }) {
  return <span className={on ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}>{String(on)}</span>
}

function Status() {
  const { offlineReady, needRefresh, installable, install, update } = usePwa()
  const [result, setResult] = useState<string>()
  const [controlled, setControlled] = useState(false)
  useEffect(() => { setControlled(Boolean(navigator.serviceWorker?.controller)) }, [])
  return <Demo className="grid gap-4">
    <div>
      <Readout label="installable"><Flag on={installable} /></Readout>
      <Readout label="needRefresh"><Flag on={needRefresh} /></Readout>
      <Readout label="offlineReady"><Flag on={offlineReady} /></Readout>
      <Readout label="page controlled by a worker"><Flag on={controlled} /></Readout>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" onClick={() => void install().then((outcome) => setResult("install() resolved " + outcome))}><Download />Install</Button>
      <Button size="sm" variant="outline" onClick={() => void update().then(() => setResult("update() resolved; no worker is waiting"))}><RefreshCw />Update</Button>
      {result && <span className="animate-in fade-in text-xs text-muted-foreground" aria-live="polite" data-testid="pwa-result">{result}</span>}
    </div>
  </Demo>
}

function Manifest() {
  const [json, setJson] = useState<string>()
  const [type, setType] = useState<string>()
  useEffect(() => {
    void fetch(manifestPath).then(async (response) => {
      setType(response.headers.get("content-type") ?? undefined)
      setJson(JSON.stringify(await response.json(), null, 2))
    }).catch(() => setJson("could not load the manifest"))
  }, [])
  return <Demo className="grid gap-3">
    <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
      <a href={manifestPath} className="font-mono text-[13px] underline-offset-4 hover:underline">{manifestPath}</a>
      <span className="min-w-0 break-all font-mono text-xs text-muted-foreground">{type}</span>
    </div>
    <pre className="m-0 max-h-72 overflow-auto rounded-lg bg-muted/40 p-3 text-xs leading-relaxed" data-testid="manifest">{json ?? "…"}</pre>
  </Demo>
}

export default function PwaDemo() {
  return <FeaturePage slug="pwa">
    <Section title="What the browser sees">
      <Status />
      <Prose>
        <p><code>usePwa()</code> reads a store the module starts before the page mounts. <code>installable</code> turns <code>true</code> only when the browser fires <code>beforeinstallprompt</code> (Chromium, on a page served over HTTPS or localhost, with a manifest); Safari and Firefox never do. <code>install()</code> resolves <code>"unavailable"</code> until then.</p>
        <p>This app registers <strong>no service worker</strong> on purpose: a worker that caches would keep answering from its cache after a deploy and in dev. So <code>offlineReady</code> and <code>needRefresh</code> stay <code>false</code>. Add <code>serviceWorker: {"{ generate: \"precache\" }"}</code> to get both, and the Update button then applies a waiting worker.</p>
      </Prose>
    </Section>
    <Section title="The manifest">
      <Manifest />
      <Prose><p>Hamur serves <code>app.manifest</code> as <code>application/manifest+json</code> and links it from every document. The module adds <code>display: "standalone"</code> and a <code>theme-color</code> meta.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="hamur.config.ts">{`
        modules: [pwa],
        app: {
          manifest: { name: "Hamur Showcase", short_name: "Hamur", theme_color: "#0a0a0a" },
        },`}</Code>
      <Code file="app/pages/features/pwa.tsx">{`
        const { installable, needRefresh, offlineReady, install, update } = usePwa()
        if (installable) await install() // "accepted" | "dismissed"
        if (needRefresh) await update()  // posts SKIP_WAITING, then reloads`}</Code>
    </Section>
  </FeaturePage>
}
