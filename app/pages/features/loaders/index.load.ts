import type { Load } from "hamur/app"
import { listPlanets } from "#server"

export const load = (async ({ depends }) => {
  depends("planets")
  return { planets: await listPlanets(), loadedAt: new Date() }
}) satisfies Load
