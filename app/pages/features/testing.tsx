import LoafCounter from "#app/components/demos/loaf-counter.tsx"
import { Code, Demo, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

export default function TestingDemo() {
  return <FeaturePage slug="testing">
    <Section title="Pages">
      <Prose><p><code>setup()</code> builds the app once for the file and serves it in the test process. <code>fetch</code> then requests it like a browser would. This app checks that the home page links every feature and that each feature page answers.</p></Prose>
      <Code file="test/app.test.ts">{`
import { fetch, setup } from "hamur/test"
import { expect, test } from "bun:test"
import { features } from "../app/lib/features.ts"

setup()

test("the home page links every feature", async () => {
  const html = await (await fetch("/")).text()
  for (const feature of features) expect(html).toContain(\`href="/features/\${feature.slug}"\`)
})

for (const feature of features) {
  test(\`/features/\${feature.slug} answers\`, async () => {
    expect((await fetch(\`/features/\${feature.slug}\`)).status).toBe(200)
  })
}`}</Code>
    </Section>
    <Section title="Handlers">
      <Prose><p><code>callHandler</code> answers a made-up request the way the server would, with no server and no build, so a handler's validation and errors are quick to test.</p></Prose>
      <Code file="test/handlers.test.ts">{`
import { callHandler, mockEvent } from "hamur/test"
import { expect, test } from "bun:test"
import { claimName } from "../server/lab.ts"

test("claimName refuses a short name", async () => {
  const response = await callHandler(claimName, mockEvent("/", { body: { name: "ab" } }))
  expect(response.status).toBe(400)
})

test("claimName answers 409 for a taken name", async () => {
  const response = await callHandler(claimName, mockEvent("/", { body: { name: "taken" } }))
  expect(response.status).toBe(409)
})`}</Code>
    </Section>
    <Section title="Components">
      <Demo><LoafCounter start={2} /></Demo>
      <Prose><p>The counter above is the component under test. <code>renderSuspended</code> renders it on the server with typed props and needs no browser. <code>mountSuspended</code> bundles it, opens it in a real browser, clicks it and gives it new props; guard it with <code>hasBrowser()</code> so a machine without Chrome skips it.</p></Prose>
      <Code file="test/component.test.ts">{`
import { hasBrowser } from "hamur/test"
import { mountSuspended, renderSuspended } from "@hamur/test-utils/react"
import { expect, mock, test } from "bun:test"
import type LoafCounter from "../app/components/demos/loaf-counter.tsx"

// This app's pwa module imports a generated file the test loader does not serve.
mock.module("#hamur/pwa/options", () => ({ default: { registerType: "prompt" } }))

test("renders on the server with its props", async () => {
  const { html } = await renderSuspended<typeof LoafCounter>("app/components/demos/loaf-counter.tsx", { props: { start: 3, label: "Rye" } })
  expect(html).toContain("Rye")
})

test.skipIf(!hasBrowser())("counts a click and takes new props", async () => {
  const counter = await mountSuspended<typeof LoafCounter>("app/components/demos/loaf-counter.tsx", { props: { start: 0 } })
  try {
    await counter.click("button[aria-label='One more']")
    expect(await counter.text("output")).toBe("1")
    await counter.setProps({ start: 5 })
    expect(await counter.text("output")).toBe("5")
  } finally {
    await counter.unmount()
  }
})`}</Code>
    </Section>
    <Section title="Run them">
      <Code>{`
bun test`}</Code>
    </Section>
  </FeaturePage>
}
