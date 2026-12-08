import { defineHandler, runTask, useStorage } from "hamur/server"

export const runHeartbeat = defineHandler({
  method: "POST",
  handler: () => runTask("heartbeat"),
})

export const lastHeartbeat = defineHandler({
  method: "GET",
  handler: async () => (await useStorage("data").getItem<{ at: string; cron: string | null }>("tasks:heartbeat")) ?? null,
})
