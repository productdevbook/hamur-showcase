import { ErrorBoundary, Link, showError } from "@hamur/adapter-react"
import { createError } from "hamur/app"
import { useState } from "react"
import { Button } from "#app/components/ui/button.tsx"
import { Code, Demo, FeaturePage, LinkList, Prose, Section } from "#app/components/feature-page.tsx"

function Fragile({ broken }: { broken: boolean }) {
  if (broken) throw new Error("The widget threw while rendering.")
  return <p className="m-0 text-sm">The widget renders fine.</p>
}

function BoundaryDemo() {
  const [broken, setBroken] = useState(false)
  return <ErrorBoundary fallback={({ error, reset }) => <div role="alert" className="flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
    <p className="m-0 text-sm text-destructive">{error instanceof Error ? error.message : "Something broke."}</p>
    <Button size="sm" variant="outline" onClick={() => { setBroken(false); reset() }}>Try again</Button>
  </div>}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Fragile broken={broken} />
      <Button size="sm" variant="outline" onClick={() => setBroken(true)}>Break it</Button>
    </div>
  </ErrorBoundary>
}

export default function StatesDemo() {
  return <FeaturePage slug="states">
    <Section title="Per route">
      <LinkList>
        <li><Link to="/features/states/slow" className="font-medium underline-offset-4 hover:underline">A page that loads slowly</Link><span className="font-mono text-xs text-muted-foreground">slow.pending.tsx</span></li>
        <li><Link to="/features/states/broken" className="font-medium underline-offset-4 hover:underline">A page whose load throws</Link><span className="font-mono text-xs text-muted-foreground">broken.error.tsx</span></li>
        <li><Link to="/features/states/item/1" className="font-medium underline-offset-4 hover:underline">An item that exists</Link><span className="font-mono text-xs text-muted-foreground">item/[id].tsx</span></li>
        <li><Link to="/features/states/item/2" className="font-medium underline-offset-4 hover:underline">An item that does not</Link><span className="font-mono text-xs text-muted-foreground">_not-found.tsx</span></li>
      </LinkList>
    </Section>
    <Section title="Inside a page">
      <Demo><BoundaryDemo /></Demo>
      <Demo className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-sm">Open <code className="font-mono">app/error.tsx</code> from a click.</p>
        <Button size="sm" variant="outline" onClick={() => showError(createError({ status: 418, message: "This error page was opened with showError()." }))}>showError()</Button>
      </Demo>
    </Section>
    <Section title="How it works">
      <Prose><p>Files beside a page give it its own states: <code>x.pending.tsx</code> while its load runs longer than <code>pendingMs</code>, <code>x.error.tsx</code> when it throws, and <code>_not-found.tsx</code> for <code>notFound()</code> in a folder. <code>app/error.tsx</code> catches the rest.</p></Prose>
      <Code file="app/pages/features/states/">{`
slow.tsx            the page
slow.load.ts        waits 1.5 s
slow.pending.tsx    shown while it waits
broken.load.ts      throws createError({ status: 503 })
broken.error.tsx    shown instead of broken.tsx
item/[id].load.ts   calls notFound() for any id but 1
_not-found.tsx      shown for that notFound()`}</Code>
      <Code file="app/pages/features/states/broken.error.tsx">{`
  import { clearError, useError } from "@hamur/adapter-react"

  export default function BrokenError() {
    const error = useError()
    return <div role="alert">
      {error?.status} {error?.message}
      <button onClick={() => clearError({ redirect: "?fixed=1" })}>Retry</button>
    </div>
  }`}</Code>
    </Section>
  </FeaturePage>
}
