import { useEffect, useState } from "react"
import { getImage, getSizes, Img, Picture } from "@hamur/image/react"
import photo from "#app/assets/sample-photo.jpg?meta"
import blur from "#app/assets/sample-photo.jpg?placeholder"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"
import { Button } from "#app/components/ui/button.tsx"
import { cn } from "cn"

const formats = ["webp", "jpeg", "png"] as const
type Format = (typeof formats)[number]

function Slider({ label, value, min, max, step, onChange, unit }: { label: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void; unit?: string }) {
  return <label className="flex items-center gap-3 text-xs text-muted-foreground">
    <span className="w-16 shrink-0">{label}</span>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="min-w-0 flex-1 accent-foreground" aria-label={label} />
    <span className="w-14 shrink-0 text-right font-mono tabular-nums text-foreground">{value}{unit}</span>
  </label>
}

function Playground() {
  const [width, setWidth] = useState(640)
  const [quality, setQuality] = useState(75)
  const [format, setFormat] = useState<Format>("webp")
  const modifiers = { width, quality, format }
  const url = getImage(photo, modifiers).url
  const sizes = getSizes(photo, { width, modifiers: { quality, format } })
  const [bytes, setBytes] = useState<number>()
  useEffect(() => {
    let live = true
    setBytes(undefined)
    void fetch(url).then((response) => response.blob()).then((blob) => { if (live) setBytes(blob.size) }).catch(() => {})
    return () => { live = false }
  }, [url])
  return <Demo className="grid gap-5">
    <div className="overflow-hidden rounded-lg border bg-muted/40">
      <Img src={photo} alt="Layered hills at dawn, a generated sample photo" width={width} quality={quality} format={format} placeholder={blur} className="block h-auto max-w-full" />
    </div>
    <div className="grid gap-3">
      <Slider label="width" value={width} min={64} max={1280} step={32} unit="px" onChange={setWidth} />
      <Slider label="quality" value={quality} min={20} max={95} step={5} onChange={setQuality} />
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Format">
        <span className="w-16 shrink-0 text-xs text-muted-foreground">format</span>
        {formats.map((item) => <Button key={item} size="xs" variant={format === item ? "default" : "outline"} aria-pressed={format === item} onClick={() => setFormat(item)}>{item}</Button>)}
      </div>
    </div>
    <div>
      <Readout label="source">{photo.width} × {photo.height} {photo.format}</Readout>
      <Readout label="transferred"><span data-testid="bytes">{bytes === undefined ? "…" : (bytes / 1024).toFixed(1) + " KB"}</span></Readout>
    </div>
    <div className="grid gap-2 text-xs">
      <p className="m-0 text-muted-foreground">getImage(photo, {"{ width, quality, format }"}).url</p>
      <code className="block break-all rounded-md bg-muted px-2 py-1.5 font-mono" data-testid="url">{url}</code>
      <p className="m-0 text-muted-foreground">getSizes(photo, {"{ width }"}).srcset</p>
      <code className="block break-all rounded-md bg-muted px-2 py-1.5 font-mono" data-testid="srcset">{sizes.srcset}</code>
    </div>
  </Demo>
}

function Formats() {
  const [on, setOn] = useState(false)
  return <Demo className="grid gap-4">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <figure className="m-0 grid min-w-0 gap-1.5">
        <Img src={photo} alt="Hills at dawn" sizes="100vw sm:320px" className="block h-auto w-full rounded-lg border" />
        <figcaption className="text-xs text-muted-foreground">Img with <code className="font-mono">sizes</code></figcaption>
      </figure>
      <figure className="m-0 grid min-w-0 gap-1.5">
        <Picture src={photo} alt="Hills at dawn" format={["webp"]} legacyFormat="jpeg" sizes="100vw sm:320px" className="block h-auto w-full rounded-lg border" />
        <figcaption className="text-xs text-muted-foreground">Picture: webp, jpeg fallback</figcaption>
      </figure>
    </div>
    <div className="flex items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">The blur placeholder is a {Math.round(blur.length / 1024 * 10) / 10} KB data URL.</p>
      <Button size="xs" variant="outline" onClick={() => setOn((value) => !value)}>{on ? "Hide" : "Show"}</Button>
    </div>
    <div className={cn("grid animate-in fade-in", !on && "hidden")}>
      <div className="h-24 rounded-lg border bg-cover bg-center" style={{ backgroundImage: `url(${blur})` }} role="img" aria-label="The blur placeholder, enlarged" />
    </div>
  </Demo>
}

export default function ImageDemo() {
  return <FeaturePage slug="image">
    <Section title="Resize it live">
      <Playground />
      <Prose><p>Every change is a different URL, <code>/_hamur/image/…</code>, made by <code>Bun.Image</code> when the browser asks, then cached. The width snaps up to the <code>image.widths</code> list and never past the source, and <code>v_</code> pins the file's content. The photo is generated by code, so it ships nothing external.</p></Prose>
    </Section>
    <Section title="Img, Picture and the placeholder">
      <Formats />
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/image.tsx">{`
        import photo from "#app/assets/sample-photo.jpg?meta"
        import blur from "#app/assets/sample-photo.jpg?placeholder"

        <Img src={photo} alt="…" width={640} quality={75} format="webp" placeholder={blur} />
        <Picture src={photo} alt="…" format={["webp"]} legacyFormat="jpeg" sizes="100vw sm:320px" />`}</Code>
      <Code file="getImage and getSizes">{`
        getImage(photo, { width: 640, quality: 75, format: "webp" }).url
        // /_hamur/image/f_webp,q_75,v_…,w_640/…/sample-photo.jpg.webp
        getSizes(photo, { width: 640 }).srcset
        // …1x, …2x`}</Code>
    </Section>
  </FeaturePage>
}
