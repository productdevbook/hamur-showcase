import { hasBrowser } from "hamur/test"
import { mountSuspended, renderSuspended } from "@hamur/test-utils/react"
import { expect, mock, test } from "bun:test"
import type LoafCounter from "../app/components/demos/loaf-counter.tsx"

// The pwa module's app plugin imports a generated module that the test loader does not serve; give it its options.
// The test loader does not serve the generated #hamur/pwa/options (hamur#228).
mock.module("#hamur/pwa/options", () => ({ default: { registerType: "prompt" } }))

test("renderSuspended renders the counter on the server with its props", async () => {
  const { html } = await renderSuspended<typeof LoafCounter>("app/components/demos/loaf-counter.tsx", { props: { start: 3, label: "Rye" } })
  expect(html).toContain("Rye")
  expect(html).toMatch(/<output[^>]*>(?:<!--[^>]*-->)*3(?:<!--[^>]*-->)*<\/output>/)
}, 60_000)

test.skipIf(!hasBrowser())("the counter mounted in a browser counts a click and takes new props", async () => {
  const counter = await mountSuspended<typeof LoafCounter>("app/components/demos/loaf-counter.tsx", { props: { start: 0 } })
  try {
    expect(await counter.text("output")).toBe("0")
    await counter.click("button[aria-label='One more']")
    expect(await counter.text("output")).toBe("1")
    await counter.setProps({ start: 5 })
    expect(await counter.text("output")).toBe("5")
  } finally {
    await counter.unmount()
  }
}, 60_000)
