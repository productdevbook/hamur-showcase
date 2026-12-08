import type { Load } from "hamur/app"
import { lastHeartbeat } from "#server"

export const load = (async ({ depends }) => {
  depends("heartbeat")
  return { heartbeat: await lastHeartbeat() }
}) satisfies Load
