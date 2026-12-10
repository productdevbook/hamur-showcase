import { useEffect, useState } from "react"
import { useAsyncData } from "@hamur/adapter-react"
import { cn } from "cn"
import { fontFaces } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Textarea } from "#app/components/ui/textarea.tsx"
import { Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"
import styles from "#app/components/demos/lora-sample.module.css"

type Weight = "regular" | "bold"

function Specimen() {
  const [text, setText] = useState("Fresh bread at six in the morning.")
  const [weight, setWeight] = useState<Weight>("regular")
  const [italic, setItalic] = useState(false)
  const [loaded, setLoaded] = useState<boolean | undefined>(undefined)
  useEffect(() => {
    void document.fonts.load("400 16px Lora").then((faces) => setLoaded(faces.length > 0))
  }, [])
  return <Demo className="grid gap-4">
    <p className={cn(styles.sample, styles[weight], italic && styles.italic, "m-0 animate-in fade-in")}>{text || "Type something"}</p>
    <Textarea value={text} onChange={(event) => setText(event.target.value)} rows={2} aria-label="Sample text" />
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex gap-1" role="group" aria-label="Weight">
        <Button size="sm" variant={weight === "regular" ? "default" : "outline"} onClick={() => setWeight("regular")}>400</Button>
        <Button size="sm" variant={weight === "bold" ? "default" : "outline"} onClick={() => setWeight("bold")}>700</Button>
        <Button size="sm" variant={italic ? "default" : "outline"} aria-pressed={italic} onClick={() => setItalic(!italic)}>Italic</Button>
      </div>
      <span className="text-xs text-muted-foreground">Lora loaded in this browser: {loaded === undefined ? "checking" : loaded ? "yes" : "no"}</span>
    </div>
  </Demo>
}

function Faces() {
  const { data, status } = useAsyncData(fontFaces, undefined)
  return <Demo className="grid gap-1">
    {status === "pending" && <p className="m-0 text-sm text-muted-foreground">Asking the server…</p>}
    {data?.faces.map((face) => <Readout key={face.src + face.weight + face.style} label={`${face.weight} ${face.style} ${face.format}`}>{face.file}</Readout>)}
    {data && data.faces.length === 0 && <p className="m-0 text-sm text-muted-foreground">No face yet: {"note" in data ? data.note : "the build has not resolved the family"}</p>}
  </Demo>
}

export default function FontsDemo() {
  return <FeaturePage slug="fonts">
    <Section title="Lora, self-hosted">
      <Specimen />
      <Prose>
        <p>Only this page names <code>Lora</code>, through a CSS module, so the module's CSS and the font's <code>@font-face</code> rules are linked here and nowhere else. The files come from the installed <code>@fontsource/lora</code> package: no font host is asked, in <code>hamur dev</code> or in the build.</p>
      </Prose>
    </Section>
    <Section title="Faces the server resolved">
      <Faces />
      <Prose><p><code>getFontData</code> lists the files the build wrote for a family, which is what a handler needs to draw an image with the same font.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="hamur.config.ts">{`
fonts: {
  families: [
    { name: "Lora", provider: "npm", weights: [400, 700], subsets: ["latin"] },
  ],
}`}</Code>
      <Code file="server/fonts-demo.ts">{`
import { getFontData } from "@hamur/fonts/server"

export const fontFaces = defineHandler({
  route: "/api/fonts-demo",
  method: "GET",
  handler: () => getFontData("Lora"),
})`}</Code>
    </Section>
  </FeaturePage>
}
