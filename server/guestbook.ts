import { defineHandler, fail } from "hamur/server"
import { useDatabase } from "@hamur/db/server"
import * as z from "zod"

/** `text`, not `message`: an object with `name` and `message` is typed as Error in the payload (hamur#145). */
export type Entry = { id: number; name: string; text: string; createdAt: string }

export const listGuestbook = defineHandler({
  method: "GET",
  async handler() {
    const rows = await useDatabase().sql<{ id: number; name: string; message: string; created_at: string }>`select id, name, message, created_at from guestbook order by id desc limit 6`
    return rows.map((row): Entry => ({ id: row.id, name: row.name, text: row.message, createdAt: row.created_at }))
  },
})

export const signGuestbook = defineHandler({
  input: z.object({
    name: z.string().trim().min(2, "Write at least 2 characters").max(40, "Keep it under 40 characters"),
    message: z.string().trim().min(5, "Write at least 5 characters").max(240, "Keep it under 240 characters"),
  }),
  async handler({ name, message }) {
    if (/https?:\/\//i.test(message)) return fail(400, { message: "Links are not allowed here.", values: { name, message } })
    await new Promise((resolve) => setTimeout(resolve, 500))
    await useDatabase().run`insert into guestbook (name, message) values (${name}, ${message})`
    return { signed: name }
  },
})
