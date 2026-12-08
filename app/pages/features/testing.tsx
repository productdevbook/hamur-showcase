import { Code, FeaturePage, Prose, Section } from "#app/components/feature-page.tsx"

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
    <Section title="Run them">
      <Code>{`
bun test`}</Code>
    </Section>
  </FeaturePage>
}
