import { useState } from "react"
import buildInfo from "virtual:build-info"
import sourdough from "#app/data/sourdough.recipe.txt"
import { Button } from "#app/components/ui/button.tsx"
import { At, Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"

function Virtual() {
  return <Demo>
    <Readout label="plugin">{buildInfo.plugin}</Readout>
    <Readout label="builtAt"><At value={buildInfo.builtAt} /></Readout>
  </Demo>
}

function Recipe() {
  const [batches, setBatches] = useState(1)
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="m-0 font-medium">{sourdough.title}</p>
        <p className="m-0 text-sm text-muted-foreground">{sourdough.yield} per batch</p>
      </div>
      <div className="flex gap-1" role="group" aria-label="Batches">
        {[1, 2, 4].map((count) => <Button key={count} size="sm" variant={batches === count ? "default" : "outline"} onClick={() => setBatches(count)}>x{count}</Button>)}
      </div>
    </div>
    <div>
      {sourdough.ingredients.map((item) => <Readout key={item.name} label={item.name}>{item.grams * batches} g</Readout>)}
    </div>
    <ol className="m-0 grid gap-1 pl-5 text-sm text-muted-foreground">
      {sourdough.steps.map((step) => <li key={step}>{step}</li>)}
    </ol>
  </Demo>
}

export default function VitePluginsDemo() {
  return <FeaturePage slug="vite-plugins">
    <Section title="A virtual module">
      <Virtual />
      <Prose><p><code>virtual:build-info</code> is a file that does not exist. A Vite plugin answers <code>resolveId</code> and <code>load</code> for it, and the build bundles what it returns. The time is the one the server or the build started with, the same in the server HTML and in the browser.</p></Prose>
    </Section>
    <Section title="A file type of our own">
      <Recipe />
      <Prose><p>A second plugin has a <code>transform</code> for <code>*.recipe.txt</code> files. The page imports <code>app/data/sourdough.recipe.txt</code> and gets an object: the text was parsed at build time, and only the object ships to the browser.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="vite-plugins.ts">{`
const buildInfo: VitePluginLike = {
  name: "build-info",
  resolveId: { filter: { id: /^virtual:build-info$/ }, handler: (id) => "\\0" + id },
  load: (id) => id === "\\0virtual:build-info" ? "export default { … }" : null,
}

const recipeFiles: VitePluginLike = {
  name: "recipe-files",
  transform: {
    filter: { id: /\\.recipe\\.txt$/ },
    handler: (code) => \`export default \${JSON.stringify(parse(code))};\`,
  },
}`}</Code>
      <Code file="hamur.config.ts">{`
import { fromVite } from "@hamur/vite-compat"

modules: [fromVite([buildInfo, recipeFiles])]`}</Code>
    </Section>
  </FeaturePage>
}
