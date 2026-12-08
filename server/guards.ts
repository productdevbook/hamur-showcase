import { defineMiddleware } from "hamur/app"
import { rateLimit, setHeader } from "hamur/server"

/** Adds the time the handler took as a response header. */
export const timing = defineMiddleware({
  async server({ event, next }) {
    const started = performance.now()
    const result = await next()
    setHeader(event, "server-timing", `handler;dur=${(performance.now() - started).toFixed(1)}`)
    return result
  },
})

/** At most 5 calls per 30 seconds for each visitor. */
export const fivePer30s = defineMiddleware({ server: rateLimit({ limit: 5, window: 30 }) })
