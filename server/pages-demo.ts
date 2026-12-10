import { cursorInput, cursorPage, defineHandler, offsetInput, offsetPage } from "hamur/server"
import { cursorQuery, offsetQuery, useDatabase } from "@hamur/db/server"
import * as z from "zod"

const bread = z.object({ id: z.number(), name: z.string(), origin: z.string() })
type Bread = z.infer<typeof bread>

export const breadFeed = defineHandler({
  route: "/api/breads/feed",
  method: "GET",
  input: cursorInput({ limit: { default: 4, max: 10 } }),
  output: cursorPage(bread),
  async handler(input) {
    const page = cursorQuery<Bread>(input, { orderBy: [["name", "asc"], ["id", "asc"]] })
    const rows = await useDatabase().sql<Bread>`select id, name, origin from breads where ${page.where} order by ${page.orderBy} limit ${page.limit}`
    return page.page(rows)
  },
})

export const breadTable = defineHandler({
  route: "/api/breads/pages",
  method: "GET",
  input: offsetInput({ perPage: { default: 5, max: 10 } }),
  output: offsetPage(bread),
  async handler(input) {
    const db = useDatabase()
    const page = offsetQuery<Bread>(input)
    const [rows, count] = await db.batch([
      db.sql<Bread>`select id, name, origin from breads order by id limit ${page.limit} offset ${page.offset}`,
      db.first<{ n: number }>`select count(*) as n from breads`,
    ])
    return page.page(rows, count?.n ?? 0)
  },
})
