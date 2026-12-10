import { defineHandler, emitAppEvent, useStorage } from "hamur/server"
import * as z from "zod"

export type ListenerRun = { listener: string; did: string; at: string }

export async function record(listener: string, did: string) {
  const kv = useStorage("data")
  const list = (await kv.getItem<ListenerRun[]>("events:runs")) ?? []
  await kv.setItem("events:runs", [{ listener, did, at: new Date().toISOString() }, ...list].slice(0, 8))
}

export const bakeBread = defineHandler({
  input: z.object({ name: z.string().trim().min(1, "Name the bread").max(40) }),
  async handler({ name }) {
    await emitAppEvent("bread.baked", { name })
    return { emittedAt: new Date().toISOString() }
  },
})

export const listenerRuns = defineHandler({
  method: "GET",
  handler: async () => (await useStorage("data").getItem<ListenerRun[]>("events:runs")) ?? [],
})
