import { defineHandler, useStorage } from "hamur/server"

async function read() {
  const kv = useStorage("data")
  const [visits, meta, keys] = await Promise.all([kv.getItem<number>("demo:visits"), kv.getMeta("demo:visits"), kv.getKeys("demo")])
  return { visits: visits ?? 0, updatedAt: meta?.mtime ? new Date(meta.mtime).toISOString() : null, keys }
}

export const readCounter = defineHandler({ method: "GET", handler: read })

export const bumpCounter = defineHandler({
  method: "POST",
  async handler() {
    const kv = useStorage("data")
    await kv.setItem("demo:visits", ((await kv.getItem<number>("demo:visits")) ?? 0) + 1)
    await kv.setItem("demo:last-note", "Expires 20 seconds after the last bump", { ttl: 20 })
    return read()
  },
})
