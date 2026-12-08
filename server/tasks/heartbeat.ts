import { defineTask, useStorage, withLock } from "hamur/server"

export default defineTask({
  description: "Write a heartbeat to storage every minute",
  async run(_payload: undefined, ctx) {
    const result = await withLock("heartbeat", async () => {
      const beat = { at: new Date().toISOString(), cron: ctx.cron ?? null }
      await useStorage("data").setItem("tasks:heartbeat", beat)
      ctx.log.info("heartbeat", beat)
      return beat
    }, { ttl: 30 })
    return result.ran ? result.value : { skipped: true }
  },
})
