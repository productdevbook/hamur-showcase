import { useEffect, useRef, useState } from "react"
import { Wheat } from "lucide-react"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"
import bakery from "#app/components/demos/styling/bakery.module.css"
import ticket from "#app/components/demos/styling/ticket.module.scss"
import stampCss from "#app/components/demos/styling/stamp.scss?inline"

function ClassNames({ map }: { map: Record<string, string> }) {
  return <dl className="m-0 grid min-w-0 gap-1 text-sm">
    {Object.entries(map).map(([key, value]) => <div key={key} className="grid min-w-0 grid-cols-1 gap-0.5 border-b py-1.5 last:border-b-0 sm:grid-cols-[7rem_1fr] sm:gap-3">
      <dt className="font-mono text-[13px] text-muted-foreground">.{key}</dt>
      <dd className="m-0 min-w-0 wrap-break-word font-mono text-[13px]">{value}</dd>
    </div>)}
  </dl>
}

function Modules() {
  return <Demo className="grid gap-4">
    <div className={bakery.card}>
      <p className={bakery["card-title"]}><Wheat className="icon size-4" />A card with composed classes</p>
    </div>
    <ClassNames map={bakery} />
  </Demo>
}

function Sass() {
  return <Demo className="grid gap-4">
    <div className={ticket.ticket}><span className={ticket.label}>Compiled from Sass</span><span className="text-sm">Variables, a mixin, nesting and <code className="font-mono text-[13px]">color.adjust</code>.</span></div>
    <ClassNames map={ticket} />
  </Demo>
}

function Inline() {
  const host = useRef<HTMLDivElement>(null)
  const [attached, setAttached] = useState(false)
  useEffect(() => {
    if (!attached || !host.current) return
    const root = host.current.shadowRoot ?? host.current.attachShadow({ mode: "open" })
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(stampCss)
    root.adoptedStyleSheets = [sheet]
    root.innerHTML = '<span class="stamp">Fresh today</span>'
  }, [attached])
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div ref={host} className="min-h-9 py-1" />
      <Button size="sm" variant="outline" disabled={attached} onClick={() => setAttached(true)}>{attached ? "Adopted" : "Adopt the sheet in a shadow root"}</Button>
    </div>
    <pre className="m-0 max-h-32 overflow-auto rounded-lg bg-muted/50 p-3 font-mono text-xs leading-relaxed wrap-break-word whitespace-pre-wrap">{stampCss}</pre>
  </Demo>
}

export default function StylingDemo() {
  return <FeaturePage slug="styling">
    <Section title="CSS modules">
      <Modules />
      <Prose>
        <p>Hamur names the classes, on the server and in the browser, so a page does not change when it hydrates. <code>composes</code> adds the classes of another rule or file to the one you name, and <code>:global(.icon)</code> keeps a class unrenamed: the icon above is styled by <code>.card :global(.icon)</code> and still carries a plain <code>icon</code> class.</p>
      </Prose>
    </Section>
    <Section title="Sass modules">
      <Sass />
      <Prose><p><code>@hamur/css</code> compiles <code>*.module.scss</code> with the <code>sass</code> package of the app, then it is a CSS module like any other. This is the only place Sass is used; Tailwind and the rest of the app need no PostCSS pass.</p></Prose>
    </Section>
    <Section title="?inline">
      <Inline />
      <Prose><p><code>import css from "./stamp.scss?inline"</code> is the compiled, minified text and no stylesheet link, the string that <code>adoptedStyleSheets</code> and shadow roots take. The page's own styles cannot reach into the shadow root, and these cannot leak out.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="bakery.module.css">{`
.card {
  composes: base;
}

.card-title {
  composes: heading from "./typography.module.css";
}

.card :global(.icon) {
  margin-right: 0.35rem;
}`}</Code>
      <Code file="app/pages/features/styling.tsx">{`
import bakery from "./bakery.module.css"
import ticket from "./ticket.module.scss"
import stampCss from "./stamp.scss?inline"

<p className={bakery["card-title"]}>…</p>

const sheet = new CSSStyleSheet()
sheet.replaceSync(stampCss)`}</Code>
    </Section>
  </FeaturePage>
}
