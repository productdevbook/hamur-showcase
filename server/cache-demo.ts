import { defineCachedFunction, defineHandler, revalidateTag } from "hamur/server"

/** A slow computation, cached for 10 seconds under the tag "clock". */
const slowTime = defineCachedFunction(
  async (label: string) => {
    await new Promise((resolve) => setTimeout(resolve, 700))
    return { label, computedAt: new Date().toISOString() }
  },
  { maxAge: 10, swr: false, tags: ["clock"], getKey: (label: string) => label },
)

export const readCachedTime = defineHandler({
  method: "GET",
  async handler() {
    const started = performance.now()
    const value = await slowTime("demo")
    return { ...value, servedAt: new Date().toISOString(), tookMs: Math.round(performance.now() - started) }
  },
})

export const expireClock = defineHandler({
  method: "POST",
  async handler() {
    await revalidateTag("clock")
    return { expired: true }
  },
})

/** The whole answer of a GET route cached for 15 seconds; x-hamur-cache says HIT, MISS or STALE. */
export const cachedRoute = defineHandler({
  route: "/api/cached-time",
  method: "GET",
  cache: { maxAge: 15 },
  handler: () => ({ computedAt: new Date().toISOString() }),
})
