import { createError, defineHandler, withLock } from "hamur/server"

/** One bake at a time: a second caller is refused at once instead of waiting. */
export const bake = defineHandler({
  method: "POST",
  async handler(caller: string) {
    const result = await withLock("oven", async () => {
      await new Promise((resolve) => setTimeout(resolve, 2000))
      return { caller, bakedAt: new Date().toISOString() }
    }, { ttl: 10 })
    if (!result.ran) throw createError({ status: 409, message: `${caller}: the oven is busy` })
    return result.value
  },
})
