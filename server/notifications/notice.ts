import { defineNotification } from "@hamur/notifications/server"
import * as z from "zod"

export default defineNotification({
  input: z.object({ title: z.string().trim().min(1).max(80), body: z.string().trim().max(240) }),
  database: ({ title, body }) => ({ title, body }),
  broadcast: ({ title }) => ({ title }),
  mail: ({ title, body }) => ({ subject: title, template: "Notice", props: { title, body } }),
  via: (to) => (to.prefs?.mail === true ? ["database", "broadcast", "mail"] : ["database", "broadcast"]),
})
