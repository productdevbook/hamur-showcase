import { defineHandler } from "hamur/server"
import { useDatabase } from "@hamur/db/server"
import * as z from "zod"

export const tableCounts = defineHandler({
  method: "GET",
  async handler() {
    const db = useDatabase()
    const [breads, guestbook] = await Promise.all([
      db.first<{ n: number }>`select count(*) as n from breads`,
      db.first<{ n: number }>`select count(*) as n from guestbook`,
    ])
    return { breads: breads?.n ?? 0, guestbook: guestbook?.n ?? 0 }
  },
})

export const searchBreads = defineHandler({
  method: "GET",
  input: z.object({ q: z.string().max(60) }),
  async handler({ q }) {
    const pattern = `%${q}%`
    return useDatabase().sql<{ id: number; name: string; origin: string; hydration: number }>`select id, name, origin, hydration from breads where name like ${pattern} or origin like ${pattern} order by name limit 8`
  },
})
