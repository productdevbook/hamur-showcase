import { Suspense } from "react"
import { Await, ClientOnly, defineLazyHydrationComponent, useData, useDeferred, useHydrated } from "@hamur/adapter-react"
import { At, Code, Demo, FeaturePage, Prose, Readout, Section } from "#app/components/feature-page.tsx"
import type { Route } from "./+types/streaming"

const LazyCounter = defineLazyHydrationComponent("visible", () => import("#app/components/demos/lazy-counter.tsx"))

function Lines({ count }: { count: number }) {
  return <div className="grid gap-2" aria-busy="true">{Array.from({ length: count }, (_, index) => <div key={index} className="h-4 animate-pulse rounded bg-muted" style={{ width: `${90 - index * 18}%` }} />)}</div>
}

function Tip({ promise }: { promise: Promise<string> }) {
  return <p className="m-0 text-sm animate-in fade-in">{useDeferred(promise)}</p>
}

function BrowserLanguage() {
  return <>{navigator.language}</>
}

function Part({ label, children }: { label: string; children?: React.ReactNode }) {
  return <div className="grid gap-2">
    <p className="m-0 font-mono text-xs text-muted-foreground">{label}</p>
    {children}
  </div>
}

export default function StreamingDemo() {
  const { sentAt, reviews, tip, broken } = useData<Route.Name>()
  const hydrated = useHydrated()
  return <FeaturePage slug="streaming">
    <Section title="Streamed parts">
      <Demo className="grid gap-6">
        <Part label="Page sent at"><p className="m-0 font-mono text-sm tabular-nums"><At value={sentAt} /></p></Part>
        <Part label="<Await>, 1.2 s">
          <Await resolve={reviews} fallback={<Lines count={3} />}>
            {(list) => <ul className="m-0 grid list-none gap-1.5 p-0 text-sm animate-in fade-in">{list.map((review) => <li key={review.name}><span className="font-medium">{review.name}</span> <span className="text-muted-foreground">{review.text}</span></li>)}</ul>}
          </Await>
        </Part>
        <Part label="useDeferred() in <Suspense>, 2.4 s">
          <Suspense fallback={<Lines count={1} />}><Tip promise={tip} /></Suspense>
        </Part>
        <Part label="<Await error>, 1.8 s">
          <Await resolve={broken} fallback={<Lines count={1} />} error={(error) => <p className="m-0 text-sm text-destructive animate-in fade-in">{error.message}</p>}>
            {(value) => <p className="m-0 text-sm">{value}</p>}
          </Await>
        </Part>
      </Demo>
      <Prose><p>Reload the page: the frame arrives at once, then each part fills in as its promise settles, all in the same response.</p></Prose>
    </Section>
    <Section title="Hydration">
      <Demo className="grid py-2">
        <Readout label="useHydrated()">{hydrated ? "true" : "false"}</Readout>
        <Readout label="<ClientOnly>"><ClientOnly fallback="…"><BrowserLanguage /></ClientOnly></Readout>
      </Demo>
      <Demo><LazyCounter /></Demo>
      <Prose><p><code>&lt;DevOnly&gt;</code> renders its children only under <code>hamur dev</code>. It is left out of this demo for now: in this version the browser renders its fallback in dev (<a href="https://github.com/productdevbook/hamur/issues/146" className="text-foreground underline underline-offset-4">hamur#146</a>).</p><p>Pages can also be islands: with <code>experimental.islands</code>, a page with <code>meta.hydrate = "islands"</code> ships no JavaScript except its <code>&lt;Island&gt;</code> components. Islands hydrate only in a build.</p></Prose>
    </Section>
    <Section title="How it works">
      <Code file="app/pages/features/streaming.load.ts">{`
export const load = (() => ({
  sentAt: new Date().toISOString(),
  reviews: fetchReviews(),   // a promise: streamed when it settles
})) satisfies Load`}</Code>
      <Code file="app/pages/features/streaming.tsx">{`
<Await resolve={reviews} fallback={<Lines />}>
  {(list) => <ul>…</ul>}
</Await>

const LazyCounter = defineLazyHydrationComponent("visible", () => import("./lazy-counter.tsx"))`}</Code>
    </Section>
  </FeaturePage>
}
