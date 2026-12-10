import { useState } from "react"
import { recipeLink } from "#server"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

type Try = { label: string; status: number; body: string }

function SignedLink() {
  const [url, setUrl] = useState("")
  const [tries, setTries] = useState<Try[]>([])
  async function open(label: string, target: string) {
    const response = await fetch(target, { headers: { accept: "application/json" } })
    const body = await response.json() as { message?: string; flour?: string }
    setTries((list) => [{ label, status: response.status, body: body.message ?? `flour ${body.flour}` }, ...list].slice(0, 4))
  }
  const tampered = url.replace("/simit", "/pide")
  return <Demo className="grid gap-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="m-0 text-sm text-muted-foreground">A link to a recipe, good for 30 seconds.</p>
      <Button size="sm" variant="outline" onClick={() => void recipeLink().then((answer) => { setUrl(answer.url); setTries([]) })}>Sign a link</Button>
    </div>
    {url && <div className="grid gap-3 animate-in fade-in">
      <code className="block rounded-md bg-muted/60 px-3 py-2 font-mono text-xs leading-5 wrap-break-word">{url}</code>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" onClick={() => void open("As signed", url)}>Open it</Button>
        <Button size="sm" variant="outline" onClick={() => void open("Path changed", tampered)}>Change the path</Button>
        <Button size="sm" variant="outline" onClick={() => void open("No signature", url.split("?")[0]!)}>Drop the signature</Button>
      </div>
    </div>}
    {tries.length > 0 && <ul className="m-0 grid list-none gap-1 p-0 text-sm" aria-live="polite">
      {tries.map((item, index) => <li key={tries.length - index} className="flex items-baseline justify-between gap-3 animate-in fade-in">
        <span>{item.label} <span className="text-muted-foreground">· {item.body}</span></span>
        <span className={item.status === 200 ? "font-mono text-xs text-emerald-600 dark:text-emerald-400" : "font-mono text-xs text-destructive"}>{item.status}</span>
      </li>)}
    </ul>}
  </Demo>
}

export default function SignedUrlsDemo() {
  return <FeaturePage slug="signed-urls">
    <Section title="A link that proves you made it">
      <SignedLink />
      <Prose><p>The signature covers the path and the whole query. A changed path, a missing signature, another purpose or a link past its expiry all get the same <code>403</code>, so the answer tells nothing. Wait 30 seconds and the signed link stops working too.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="server/signed-demo.ts">{`
export const recipeLink = defineHandler({
  method: "POST",
  handler: async () => ({ url: await signURL("/api/recipe/simit", { purpose: "recipe", ttl: 30 }) }),
})

export const recipe = defineHandler({
  route: "/api/recipe/:name",
  method: "GET",
  async handler({ name }: { name: string }, { event }) {
    await verifySignedURL(event, { purpose: "recipe" })
    return { name, flour: "500 g" }
  },
})`}</Code>
    </Section>
  </FeaturePage>
}
