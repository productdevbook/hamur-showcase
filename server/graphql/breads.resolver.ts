import { defineResolvers } from "hamur/server"
import { useDatabase } from "@hamur/db/server"

type Row = { id: number; name: string; origin: string; hydration: number }

export default defineResolvers({
  Query: {
    breads: async (_parent, { origin, first }) => {
      const limit = Math.min(first ?? 5, 15)
      const db = useDatabase()
      const rows = origin
        ? await db.sql<Row>`select id, name, origin, hydration from breads where origin = ${origin} order by name limit ${limit}`
        : await db.sql<Row>`select id, name, origin, hydration from breads order by name limit ${limit}`
      return rows.map(toBread)
    },
    bread: async (_parent, { id }) => {
      const [row] = await useDatabase().sql<Row>`select id, name, origin, hydration from breads where id = ${Number(id)}`
      return row ? toBread(row) : null
    },
    origins: async () => (await useDatabase().sql<{ origin: string }>`select distinct origin from breads order by origin`).map((row) => row.origin),
  },
  Bread: {
    neighbours: async (bread) => (await useDatabase().sql<Row>`select id, name, origin, hydration from breads where origin = ${bread.origin} and id != ${Number(bread.id)} order by name`).map(toBread),
  },
  Subscription: {
    proof: {
      async *subscribe(_parent, { minutes }) {
        const total = Math.max(1, Math.min(minutes ?? 5, 10))
        for (let left = total; left >= 0; left--) {
          if (left < total) await new Promise((resolve) => setTimeout(resolve, 1000))
          yield { proof: { left, done: left === 0 } }
        }
      },
    },
  },
})

function toBread(row: Row) {
  return { id: String(row.id), name: row.name, origin: row.origin, hydration: row.hydration, neighbours: [] }
}
