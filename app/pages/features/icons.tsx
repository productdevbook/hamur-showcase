import { useState } from "react"
import { Icon } from "@hamur/icon/react"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

type Mode = "svg" | "css"

function Gallery() {
  const [size, setSize] = useState(32)
  const [mode, setMode] = useState<Mode>("svg")
  return <Demo className="grid gap-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <label className="flex min-w-0 flex-1 items-center gap-3 text-sm text-muted-foreground">
        <span className="shrink-0">Size</span>
        <input type="range" min={16} max={64} step={4} value={size} onChange={(event) => setSize(Number(event.target.value))} className="min-w-0 flex-1 accent-foreground" aria-label="Icon size" />
        <span className="w-12 shrink-0 text-right font-mono text-[13px] tabular-nums text-foreground">{size}px</span>
      </label>
      <div className="flex gap-1" role="group" aria-label="Render mode">
        <Button size="sm" variant={mode === "svg" ? "default" : "outline"} onClick={() => setMode("svg")}>svg</Button>
        <Button size="sm" variant={mode === "css" ? "default" : "outline"} onClick={() => setMode("css")}>css</Button>
      </div>
    </div>
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
      {[
        { name: "bread:loaf", label: "bread:loaf", icon: <Icon name="bread:loaf" size={size} mode={mode} title="Loaf" /> },
        { name: "bread:baguette", label: "bread:baguette", icon: <Icon name="bread:baguette" size={size} mode={mode} title="Baguette" /> },
        { name: "bread:roll", label: "bread:roll", icon: <Icon name="bread:roll" size={size} mode={mode} title="Roll" /> },
        { name: "lucide:croissant", label: "lucide:croissant", icon: <Icon name="lucide:croissant" size={size} mode={mode} title="Croissant" /> },
        { name: "lucide:wheat", label: "lucide:wheat", icon: <Icon name="lucide:wheat" size={size} mode={mode} title="Wheat" /> },
        { name: "lucide:cookie", label: "lucide:cookie", icon: <Icon name="lucide:cookie" size={size} mode={mode} title="Cookie" /> },
      ].map((item) => <li key={item.name} className="grid min-w-0 justify-items-center gap-3 rounded-lg border p-3 animate-in fade-in">
        <span className="grid h-16 place-items-center">{item.icon}</span>
        <span className="max-w-full min-w-0 wrap-break-word text-center font-mono text-xs text-muted-foreground">{item.label}</span>
      </li>)}
    </ul>
  </Demo>
}

export default function IconsDemo() {
  return <FeaturePage slug="icons">
    <Section title="Two collections, two modes">
      <Gallery />
      <Prose>
        <p>The top row is <code>bread</code>, a collection of three SVG files in <code>app/assets/icons/</code>. The bottom row comes from the installed <code>@iconify-json/lucide</code>. <strong>svg</strong> draws an inline <code>&lt;svg&gt;</code>; <strong>css</strong> draws a <code>&lt;span&gt;</code> with one mask rule, painted in the text colour. Both are read from the server's own bundle: no icon is fetched from a third party.</p>
      </Prose>
    </Section>
    <Section title="How it works">
      <Code file="hamur.config.ts">{`
icon: {
  customCollections: [{ prefix: "bread", dir: "app/assets/icons" }],
}`}</Code>
      <Code file="app/pages/features/icons.tsx">{`
import { Icon } from "@hamur/icon/react"

<Icon name="bread:loaf" size={32} title="Loaf" />
<Icon name="lucide:croissant" size={32} mode="css" />`}</Code>
      <Prose><p>A file name is the icon name: <code>loaf.svg</code> is <code>bread:loaf</code>. Names written as string literals in the source reach the browser inside the app, so a client navigation draws them with no request. Without a <code>title</code> an icon is decorative and hidden from screen readers.</p></Prose>
    </Section>
  </FeaturePage>
}
