import { callHandler, mockEvent } from "hamur/test"
import { expect, test } from "bun:test"
import { claimName } from "../server/lab.ts"
import { getForecast } from "../server/catalog.ts"

test("claimName refuses a short name", async () => {
  const response = await callHandler(claimName, mockEvent("/", { body: { name: "ab" } }))
  expect(response.status).toBe(400)
})

test("claimName answers 409 for a taken name", async () => {
  const response = await callHandler(claimName, mockEvent("/", { body: { name: "taken" } }))
  expect(response.status).toBe(409)
})

test("claimName claims a free name", async () => {
  const response = await callHandler(claimName, mockEvent("/", { body: { name: "free-name" } }))
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ name: "free-name" })
})

test("getForecast reads its query", async () => {
  const response = await callHandler(getForecast, mockEvent("/api/forecast?city=Oslo"))
  expect(response.status).toBe(200)
  expect(await response.json()).toMatchObject({ city: "Oslo" })
})
