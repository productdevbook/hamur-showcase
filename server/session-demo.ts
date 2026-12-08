import { defineHandler, getCookie, setCookie, useSession } from "hamur/server"
import * as z from "zod"

export const readSession = defineHandler({
  method: "GET",
  async handler(_input: undefined, { event }) {
    const session = await useSession<{ hits?: number; since?: string }>(event, { maxAge: 60 * 60 })
    return { id: session.id ?? null, hits: session.data.hits ?? 0, since: session.data.since ?? null, greeting: getCookie(event, "greeting") ?? null }
  },
})

export const countSession = defineHandler({
  method: "POST",
  async handler(_input: undefined, { event }) {
    const session = await useSession<{ hits?: number; since?: string }>(event, { maxAge: 60 * 60 })
    await session.update({ hits: (session.data.hits ?? 0) + 1, since: session.data.since ?? new Date().toISOString() })
    return { id: session.id ?? null, hits: session.data.hits ?? 0, since: session.data.since ?? null }
  },
})

export const clearSession = defineHandler({
  method: "POST",
  async handler(_input: undefined, { event }) {
    const session = await useSession(event, { maxAge: 60 * 60 })
    await session.clear()
    return { cleared: true }
  },
})

export const saveGreeting = defineHandler({
  input: z.object({ greeting: z.string().trim().min(1, "Write something").max(40) }),
  handler({ greeting }, { event }) {
    setCookie(event, "greeting", greeting, { maxAge: 600, sameSite: "lax", httpOnly: true, path: "/" })
    return { greeting }
  },
})
