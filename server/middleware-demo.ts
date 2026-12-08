import { defineHandler } from "hamur/server"
import { fivePer30s, timing } from "./guards.ts"

export const limitedPing = defineHandler({
  route: "/api/limited",
  method: "GET",
  middleware: [timing, fivePer30s],
  handler: () => ({ ok: true, at: new Date().toISOString() }),
})
