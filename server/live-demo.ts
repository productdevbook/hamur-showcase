import { defineHandler, publish, subscribe } from "hamur/server"
import * as z from "zod"

/** Sends the server's time every second to every reader. */
export const serverClock = defineHandler({
  live: true,
  async *handler(_input: undefined, { signal }) {
    while (!signal.aborted) {
      yield { now: new Date().toISOString() }
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  },
})

export type Shout = { text: string; at: string }
const recent: Shout[] = []

export const shout = defineHandler({
  input: z.object({ text: z.string().trim().min(1, "Write something").max(80, "Keep it under 80 characters") }),
  async handler({ text }) {
    const item = { text, at: new Date().toISOString() }
    recent.unshift(item)
    recent.length = Math.min(recent.length, 5)
    await publish("showcase:shouts", item)
    return item
  },
})

/** Follows the topic: the first value is the recent list, then the list again after each shout. */
export const shouts = defineHandler({
  live: true,
  async *handler(_input: undefined, { signal }) {
    const messages = subscribe("showcase:shouts", { signal })
    yield [...recent]
    for await (const _message of messages) yield [...recent]
  },
})
