import { createError, defineHandler } from "hamur/server"
import * as z from "zod"

const reactions = new Map<string, number>([["🍞", 3], ["🥐", 5], ["🧁", 2]])

export const listReactions = defineHandler({ method: "GET", handler: () => Object.fromEntries(reactions) })

/** Slow on purpose; fails when asked to, so the page can show the rollback. */
export const react = defineHandler({
  input: z.object({ emoji: z.enum(["🍞", "🥐", "🧁"]), fail: z.boolean().default(false) }),
  async handler({ emoji, fail }) {
    await new Promise((resolve) => setTimeout(resolve, 1200))
    if (fail) throw createError({ status: 503, message: "The oven is busy. Your reaction was not saved." })
    reactions.set(emoji, (reactions.get(emoji) ?? 0) + 1)
    return Object.fromEntries(reactions)
  },
})
