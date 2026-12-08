import { fetch, setup } from "hamur/test"
import { expect, test } from "bun:test"
import { features } from "../app/lib/features.ts"

setup()

test("the home page links every feature", async () => {
  const response = await fetch("/")
  expect(response.status).toBe(200)
  const html = await response.text()
  for (const feature of features) expect(html).toContain(`href="/features/${feature.slug}"`)
})

test("/features moved to the home page", async () => {
  const response = await fetch("/features", { redirect: "manual" })
  expect(response.status).toBe(308)
  expect(new URL(response.headers.get("location") ?? "", "http://app.test").pathname).toBe("/")
})

for (const feature of features) {
  test(`/features/${feature.slug} answers`, async () => {
    expect((await fetch(`/features/${feature.slug}`)).status).toBe(200)
  })
}
